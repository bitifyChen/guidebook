<script setup>
import { computed, onMounted, reactive, ref, shallowRef, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Clipboard, ExternalLink, ImagePlus, Upload } from 'lucide-vue-next';
import {
  applyItineraryAIFill,
  getItineraryAIFillSnapshot,
} from '@/api/itinerary';
import { uploadImage } from '@/api/storage';
import {
  buildAIFillPreview,
  getAIFillImageSources,
  ItineraryAIFillConflictError,
  parseAIFillJson,
} from '@/utils/itineraryAIFill';
import { uploadItineraryAIFillImages } from '@/utils/itineraryAIFillImages';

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

const imageSources = computed(() =>
  getAIFillImageSources(draft.value?.changes || [])
);
const missingFiles = computed(() =>
  imageSources.value.filter(
    (source) =>
      source.startsWith('file:') && !files.has(source) && !uploaded.has(source)
  )
);
const createCount = computed(
  () => draft.value?.changes.filter(({ current }) => !current).length || 0
);
const updateCount = computed(
  () => (draft.value?.changes.length || 0) - createCount.value
);
const unavailable = computed(
  () => props.disabled || !props.trip?.id || props.trip.status === 'archived'
);

watch(busy, (value) => emit('update:busy', value), { flush: 'sync' });
watch(
  jsonText,
  (value) => {
    draft.value = null;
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
  const { title, startDate, endDate, timezone } = props.trip || {};
  const existing = props.items.map(
    ({ id, day, order, location, fixedStartTime, parentId }) => ({
      id,
      day,
      order,
      location,
      fixedStartTime,
      parentId,
    })
  );
  props.copyText(
    [
      '把本對話中已確認的旅程與圖片整理成可匯入 Guidebook 的 JSON，並附上 JSON 引用的本機圖片原檔。',
      `旅程：${title || '未命名'}，日期：${startDate || '未設定'} ～ ${endDate || '未設定'}，時區：${timezone || '未設定'}。`,
      `可匯入的天數：${props.dayOptions.map(({ day }) => day).join('、') || '未設定'}。`,
      '以下既有行程供比對 ID，只更新要修改的欄位。',
      JSON.stringify(existing),
      '',
      skillText.value,
    ].join('\n'),
    '已複製 AI 指令與 Skill'
  );
};

const loadJsonFile = async (event) => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    jsonText.value = (await file.text()).replace(/^\uFEFF/, '');
  } catch {
    errorText.value = '無法讀取 JSON 檔案，請重新選取。';
  }
};

const chooseImages = (event, source) => {
  for (const file of event.target.files || []) {
    const key = source || `file:${file.name}`;
    uploaded.delete(key);
    files.set(key, file);
    if (failedImage.value === key) {
      failedImage.value = '';
      errorText.value = '';
    }
  }
  event.target.value = '';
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
    !draft.value?.changes.length ||
    missingFiles.value.length ||
    busy.value ||
    unavailable.value
  )
    return;
  const { changes, snapshot, dayStarts } = draft.value;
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
      uploader: uploadImage,
      onProgress: (done, total) => {
        progress.value = `已上傳 ${done} / ${total} 張圖片`;
      },
    });
    progress.value = '正在儲存行程…';
    await applyItineraryAIFill({ snapshot, changes: prepared, dayStarts });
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
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <div class="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
      <div class="space-y-2">
        <p class="text-sm text-slate-700">
          將指令貼到已討論好行程的 AI 對話，再把產出的 JSON 與圖片帶回這裡。
        </p>
        <div class="flex flex-wrap items-center gap-2 text-xs font-bold">
          <button
            type="button"
            class="ai-button"
            :disabled="!skillText || busy"
            @click="copyPrompt"
          >
            <Clipboard :size="14" /> 複製 AI 指令
          </button>
          <button
            type="button"
            class="ai-button"
            @click="copyText(skillUrl, '已複製 Skill 連結')"
          >
            複製 Skill 連結
          </button>
          <a :href="skillPath" target="_blank" rel="noopener" class="ai-button">
            檢視 Skill <ExternalLink :size="14" />
          </a>
        </div>
        <p v-if="skillError" class="text-xs text-amber-800">{{ skillError }}</p>
      </div>

      <div class="space-y-2">
        <label
          for="itinerary-ai-json"
          class="block text-sm font-bold text-slate-800"
          >AI 產出的 JSON</label
        >
        <textarea
          id="itinerary-ai-json"
          v-model="jsonText"
          :disabled="busy"
          rows="7"
          spellcheck="false"
          class="block w-full resize-y rounded-xl border border-slate-200 bg-white p-3 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          placeholder="貼上 AI 回傳的行程 JSON"
        ></textarea>
        <div class="flex flex-wrap gap-2 text-xs font-bold">
          <label
            class="ai-button cursor-pointer focus-within:ring-2 focus-within:ring-indigo-500"
          >
            <Upload :size="14" /> 選擇 JSON
            <input
              type="file"
              accept=".json,application/json"
              class="sr-only"
              :disabled="busy"
              @change="loadJsonFile"
            />
          </label>
          <label
            class="ai-button cursor-pointer focus-within:ring-2 focus-within:ring-indigo-500"
          >
            <ImagePlus :size="14" /> 選擇圖片
            <input
              type="file"
              :accept="fileTypes"
              multiple
              class="sr-only"
              :disabled="busy"
              @change="chooseImages($event)"
            />
          </label>
          <span v-if="files.size" class="self-center text-slate-600"
            >已選 {{ files.size }} 張圖片</span
          >
        </div>
      </div>

      <div v-if="draft" class="space-y-3">
        <p class="text-sm font-bold text-slate-800">
          預覽 · 新增 {{ createCount }} 筆 · 更新 {{ updateCount }} 筆 ·
          {{ imageSources.length }} 張圖片
        </p>
        <p v-if="!draft.changes.length" class="text-sm text-slate-600">
          行程已是最新內容。
        </p>
        <ul
          v-else
          class="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white"
        >
          <li
            v-for="{ id, day, current, item, fields } in draft.changes"
            :key="id"
            class="px-3 py-2.5"
          >
            <div class="flex flex-wrap items-baseline gap-x-2 text-sm">
              <span class="text-xs font-bold text-indigo-700"
                >{{ current ? '更新' : '新增' }} · D{{ day }}</span
              >
              <span class="font-bold text-slate-900">{{ item.location }}</span>
              <span v-if="item.startTime" class="text-xs text-slate-600"
                >{{ item.startTime }}–{{ item.endTime }}</span
              >
            </div>
            <p
              v-if="item.description || current"
              class="mt-1 text-xs text-slate-600"
            >
              {{ item.description }}
              <span v-if="current" class="block"
                >更新欄位：{{ Object.keys(fields).join('、') }}</span
              >
            </p>
            <details class="mt-1 text-xs text-slate-600">
              <summary class="cursor-pointer font-medium">查看匯入欄位</summary>
              <pre
                class="mt-2 whitespace-pre-wrap break-all rounded-lg bg-slate-50 p-2"
                >{{ JSON.stringify(fields, null, 2) }}</pre
              >
            </details>
          </li>
        </ul>
        <p
          v-for="entry in draft.dayStarts"
          :key="entry.day"
          class="text-xs text-slate-700"
        >
          D{{ entry.day }} 起始時間會設為 {{ entry.start }}
        </p>
        <ul
          v-if="draft.warnings.length"
          class="space-y-1 rounded-xl bg-amber-50 p-3 text-xs text-amber-900"
        >
          <li v-for="(warning, index) in draft.warnings" :key="index">
            {{ warning }}
          </li>
        </ul>
        <ul
          v-if="missingFiles.length"
          class="space-y-1 rounded-xl bg-amber-50 p-3 text-xs text-amber-900"
        >
          <li v-for="source in missingFiles" :key="source">
            待選取 {{ source.slice(5) }}
          </li>
        </ul>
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
          @change="chooseImages($event, failedImage)"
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
          !draft?.changes.length ||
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
