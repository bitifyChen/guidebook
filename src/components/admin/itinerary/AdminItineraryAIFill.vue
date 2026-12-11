<script setup>
import { computed, onMounted, reactive, ref, shallowRef, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Clipboard, ExternalLink, ImagePlus, Upload } from 'lucide-vue-next';
import {
  applyItineraryAIFill,
  getItineraryAIFillSnapshot,
} from '@/api/itinerary';
import { uploadItineraryImage } from '@/utils/itineraryImageUpload';
import {
  buildAIFillPreview,
  AI_FILL_FORMAT_VERSION,
  getAIFillImageSources,
  ItineraryAIFillConflictError,
  parseAIFillJson,
} from '@/utils/itineraryAIFill';
import { uploadItineraryAIFillImages } from '@/utils/itineraryAIFillImages';
import {
  MAX_JSON_BYTES,
  readItineraryImportPackage,
} from '@/utils/itineraryImportPackage';
import AdminItineraryImportPreview from './AdminItineraryImportPreview.vue';

const props = defineProps({
  trip: { type: Object, default: null },
  items: { type: Array, default: () => [] },
  dayOptions: { type: Array, default: () => [] },
  disabled: { type: Boolean, default: false },
  copyText: { type: Function, required: true },
});
const emit = defineEmits(['applied', 'update:busy', 'update:dirty']);

const skillPath = `${import.meta.env.BASE_URL}skills/guidebook-itinerary/SKILL.md`;
const skillUrl = new URL(skillPath, 'https://guidebook.chenchenworkshop.com')
  .href;
const templatePath = `${import.meta.env.BASE_URL}skills/guidebook-itinerary/template.json`;
const skillText = ref('');
const skillError = ref('');
const jsonText = ref('');
const draft = shallowRef(null);
const errorText = ref('');
const failedImage = ref('');
const busy = ref(false);
const progress = ref('');
const files = reactive(new Map());
const uploaded = reactive(new Map());
const excludedDays = ref([]);
const includeDay = (day) => !excludedDays.value.includes(day);

const selectedChanges = computed(() =>
  (draft.value?.changes || []).filter(({ day }) => includeDay(day))
);
const imageSources = computed(() =>
  getAIFillImageSources(selectedChanges.value)
);
const missingFiles = computed(() =>
  imageSources.value.filter(
    (source) =>
      source.startsWith('file:') && !files.has(source) && !uploaded.has(source)
  )
);
const createCount = computed(
  () => selectedChanges.value.filter(({ current }) => !current).length
);
const updateCount = computed(
  () => selectedChanges.value.length - createCount.value
);
const unavailable = computed(
  () => props.disabled || !props.trip?.id || props.trip.status === 'archived'
);

watch(busy, (value) => emit('update:busy', value), { flush: 'sync' });
watch(
  jsonText,
  (value) => {
    draft.value = null;
    excludedDays.value = [];
    errorText.value = '';
    failedImage.value = '';
    emit('update:dirty', Boolean(value.trim()));
  },
  { flush: 'sync' }
);

onMounted(async () => {
  try {
    const response = await fetch(skillPath);
    if (!response.ok) throw new Error();
    const content = await response.text();
    if (!content.startsWith('---')) throw new Error();
    skillText.value = content;
  } catch {
    skillError.value = '無法載入 Skill，請重開 AI 填入後再試。';
  }
});

const copyPrompt = () => {
  const { id, title, startDate, endDate, timezone } = props.trip || {};
  const existing = props.items.map(
    ({ id, day, order, location, fixedStartTime, parentId, geo, map }) => ({
      id,
      day,
      order,
      location,
      fixedStartTime,
      parentId,
      geo,
      map,
    })
  );
  props.copyText(
    [
      '把本對話已確認的行程、Google 地圖座標與圖片整理成 Guidebook 匯入包。若能操作已登入的 Guidebook，請把匯入包放進這趟旅程的「匯入行程」，保留預覽供我確認。',
      `旅程：${title || '未命名'}，日期：${startDate || '未設定'} ～ ${endDate || '未設定'}，時區：${timezone || '未設定'}。`,
      `匯入格式：${JSON.stringify({ formatVersion: AI_FILL_FORMAT_VERSION, tripId: id, items: [] })}`,
      `每日設定：${JSON.stringify(props.dayOptions)}`,
      '以下既有行程供比對 ID，只更新要修改的欄位。',
      JSON.stringify(existing),
      '',
      skillText.value,
    ].join('\n'),
    '已複製 AI 指令與 Skill'
  );
};

const addImages = (images, source) => {
  for (const file of images) {
    const key = source || `file:${file.name}`;
    uploaded.delete(key);
    files.set(key, file);
    if (failedImage.value === key) {
      failedImage.value = '';
      errorText.value = '';
    }
  }
};

const chooseReplacement = (event) => {
  addImages(event.target.files || [], failedImage.value);
  event.target.value = '';
};

const loadImportFiles = async (selection) => {
  if (busy.value || unavailable.value || !selection?.length) return;
  const batch = [...selection];
  const documents = batch.filter((file) => /\.(json|zip)$/i.test(file.name));
  if (documents.length > 1) {
    draft.value = null;
    errorText.value = '一次只放入一份 JSON 或 ZIP 匯入包。';
    return;
  }
  const attachments = batch.filter((file) => !documents.includes(file));
  const [file] = documents;
  if (!file) {
    addImages(attachments);
    return;
  }

  busy.value = true;
  draft.value = null;
  progress.value = '正在讀取匯入檔案…';
  errorText.value = '';
  try {
    const isPackage = /\.zip$/i.test(file.name);
    if (!isPackage && file.size > MAX_JSON_BYTES) {
      throw new Error('請使用 2 MB 以下的 JSON。');
    }
    const bundle = isPackage
      ? await readItineraryImportPackage(file)
      : { json: (await file.text()).replace(/^\uFEFF/, ''), images: [] };
    parseAIFillJson(bundle.json);
    jsonText.value = bundle.json;
    excludedDays.value = [];
    if (isPackage) {
      files.clear();
      uploaded.clear();
    }
    addImages([...bundle.images, ...attachments]);
  } catch (error) {
    errorText.value = error.message || '無法讀取匯入檔案，請重新選取。';
    return;
  } finally {
    busy.value = false;
    progress.value = '';
  }
  await previewImport();
};

const chooseImportFiles = (event) => {
  const selection = [...(event.target.files || [])];
  event.target.value = '';
  return loadImportFiles(selection);
};

const toggleDay = (day) => {
  excludedDays.value = includeDay(day)
    ? [...excludedDays.value, day]
    : excludedDays.value.filter((value) => value !== day);
};

const previewImport = async () => {
  if (busy.value || unavailable.value) return;
  busy.value = true;
  draft.value = null;
  errorText.value = '';
  failedImage.value = '';
  try {
    const payload = parseAIFillJson(jsonText.value);
    const snapshot = await getItineraryAIFillSnapshot(props.trip.id);
    draft.value = { ...buildAIFillPreview(payload, snapshot), snapshot };
  } catch (error) {
    errorText.value = error.message || '無法產生預覽。';
  } finally {
    busy.value = false;
  }
};

const apply = async () => {
  if (
    !selectedChanges.value.length ||
    missingFiles.value.length ||
    busy.value ||
    unavailable.value
  )
    return;
  const { snapshot, dayStarts } = draft.value;
  const changes = selectedChanges.value;
  const selectedDayStarts = dayStarts.filter(({ day }) => includeDay(day));
  const result = { created: createCount.value, updated: updateCount.value };
  busy.value = true;
  progress.value = imageSources.value.length
    ? '正在處理圖片…'
    : '正在儲存行程…';
  errorText.value = '';
  failedImage.value = '';
  try {
    const prepared = await uploadItineraryAIFillImages({
      changes,
      files,
      uploaded,
      uploader: uploadItineraryImage,
      onProgress: (done, total) => {
        progress.value = `已上傳 ${done} / ${total} 張圖片`;
      },
    });
    progress.value = '正在儲存行程…';
    await applyItineraryAIFill({
      snapshot,
      changes: prepared,
      dayStarts: selectedDayStarts,
    });
    jsonText.value = '';
    emit('applied', result);
  } catch (error) {
    if (error instanceof ItineraryAIFillConflictError) draft.value = null;
    failedImage.value = error.imageSource || '';
    errorText.value = error.message || '套用失敗，請重試。';
  } finally {
    busy.value = false;
    progress.value = '';
  }
};

const fileTypes = 'image/jpeg,image/png,image/webp,image/gif,image/bmp';
const importFileTypes = `.json,.zip,application/json,application/zip,${fileTypes}`;
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <div class="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <button
          type="button"
          class="ai-button"
          :disabled="!skillText || busy"
          @click="copyPrompt"
        >
          <Clipboard :size="15" /> 複製旅程指令
        </button>
        <details class="text-sm text-slate-600">
          <summary class="cursor-pointer px-2 py-2.5 font-semibold">
            格式與範例
          </summary>
          <div
            class="flex flex-wrap gap-3 px-2 text-xs font-semibold text-indigo-700"
          >
            <a :href="templatePath" download>下載 JSON 範例</a>
            <a
              :href="skillPath"
              target="_blank"
              rel="noopener"
              class="inline-flex items-center gap-1"
            >
              檢視 Skill <ExternalLink :size="13" />
            </a>
            <button
              type="button"
              @click="copyText(skillUrl, '已複製 Skill 連結')"
            >
              複製 Skill 連結
            </button>
          </div>
        </details>
      </div>
      <p v-if="skillError" class="text-xs text-amber-800">{{ skillError }}</p>

      <div
        class="space-y-2 rounded-xl border border-dashed border-slate-300 bg-white px-4 py-4"
        @dragover.prevent
        @drop.prevent="loadImportFiles($event.dataTransfer.files)"
      >
        <label
          class="ai-button cursor-pointer focus-within:ring-2 focus-within:ring-indigo-500"
        >
          <Upload :size="16" /> 選擇匯入包或附件
          <input
            type="file"
            :accept="importFileTypes"
            multiple
            class="sr-only"
            :disabled="busy || unavailable"
            @change="chooseImportFiles"
          />
        </label>
        <p class="text-xs text-slate-600">
          可拖入 ZIP，或同時拖入 JSON 與圖片。
        </p>
      </div>

      <div class="space-y-2">
        <label
          for="itinerary-ai-json"
          class="block text-sm font-bold text-slate-800"
          >行程 JSON</label
        >
        <textarea
          id="itinerary-ai-json"
          v-model="jsonText"
          :disabled="busy"
          :rows="draft ? 3 : 6"
          spellcheck="false"
          class="block w-full resize-y rounded-xl border border-slate-200 bg-white p-3 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          placeholder="貼上 AI 回傳的行程 JSON"
        ></textarea>
      </div>

      <div v-if="draft" class="space-y-3">
        <p class="text-sm font-bold text-slate-800" aria-live="polite">
          預覽 · 新增 {{ createCount }} 筆 · 更新 {{ updateCount }} 筆 ·
          {{ imageSources.length }} 張圖片
        </p>
        <p v-if="!draft.changes.length" class="text-sm text-slate-600">
          行程已是最新內容。
        </p>
        <AdminItineraryImportPreview
          v-else
          :days="draft.days"
          :excluded-days="excludedDays"
          :disabled="busy"
          @toggle-day="toggleDay"
        />
        <details
          v-if="imageSources.length"
          :open="Boolean(missingFiles.length)"
          class="rounded-xl border border-slate-200 bg-white"
        >
          <summary
            class="cursor-pointer px-3 py-2.5 text-sm font-semibold text-slate-800"
          >
            圖片 {{ imageSources.length }} 張<span
              v-if="missingFiles.length"
              class="text-amber-800"
            >
              · 缺少 {{ missingFiles.length }} 張</span
            >
          </summary>
          <ul class="divide-y divide-slate-100 border-t border-slate-100">
            <li
              v-for="source in imageSources"
              :key="source"
              class="flex items-start justify-between gap-3 px-3 py-2 text-xs"
            >
              <span class="min-w-0 break-all text-slate-700">{{
                source.startsWith('file:') ? source.slice(5) : source
              }}</span>
              <span
                v-if="missingFiles.includes(source)"
                class="shrink-0 text-amber-800"
                >待選取 {{ source.slice(5) }}</span
              >
              <span v-else class="shrink-0 font-medium text-slate-600">{{
                uploaded.has(source)
                  ? '已上傳'
                  : files.has(source)
                    ? '已配對'
                    : '套用時轉存'
              }}</span>
            </li>
          </ul>
        </details>
      </div>
    </div>

    <footer
      class="admin-drawer-footer flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-white p-4"
    >
      <p
        v-if="errorText"
        role="alert"
        class="w-full break-words text-sm text-red-700"
      >
        {{ errorText }}
      </p>
      <label
        v-if="failedImage"
        class="ai-button w-fit cursor-pointer text-sm font-bold focus-within:ring-2 focus-within:ring-indigo-500"
      >
        <ImagePlus :size="15" /> 選擇替代圖片
        <input
          type="file"
          :accept="fileTypes"
          class="sr-only"
          :disabled="busy"
          @change="chooseReplacement"
        />
      </label>
      <p
        v-if="unavailable || progress"
        role="status"
        class="w-full text-xs text-slate-600"
      >
        {{ progress || '請選擇可編輯的旅程，並完成尚未儲存的行程編輯。' }}
      </p>
      <button
        type="button"
        class="ai-button text-sm font-bold"
        :disabled="busy || unavailable || !jsonText.trim()"
        @click="previewImport"
      >
        產生預覽
      </button>
      <button
        type="button"
        class="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50"
        :disabled="
          busy ||
          unavailable ||
          !selectedChanges.length ||
          Boolean(missingFiles.length)
        "
        @click="apply"
      >
        確認套用
      </button>
    </footer>
  </div>
</template>

<style scoped>
.ai-button {
  @apply inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700 hover:bg-slate-100 disabled:opacity-50;
}
</style>
