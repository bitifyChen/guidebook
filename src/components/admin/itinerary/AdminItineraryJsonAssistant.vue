<script setup>
import { computed, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import AdminDrawer from '@/components/admin/shared/AdminDrawer.vue';
import AdminItineraryAIFill from './AdminItineraryAIFill.vue';
import {
  Braces,
  Check,
  Clipboard,
  ClipboardCheck,
  RefreshCw,
  Wand2,
  Sparkles,
} from 'lucide-vue-next';
import {
  buildDayItineraryJson,
  buildFullItineraryJson,
  buildItineraryAIPrompt,
} from '@/utils/itineraryJsonAssistant';

const props = defineProps({
  open: { type: Boolean, default: false },
  items: { type: Array, default: () => [] },
  dayOptions: { type: Array, default: () => [] },
  selectedDay: { type: Number, default: 1 },
  trip: { type: Object, default: null },
  aiDisabled: { type: Boolean, default: false },
});

const emit = defineEmits(['update:open', 'apply-json', 'ai-applied']);

const panelOpen = computed({
  get: () => props.open,
  set: (value) => emit('update:open', value),
});

const mode = ref('day');
const day = ref(props.selectedDay || 1);
const jsonText = ref('');
const parseError = ref('');
const tab = ref('json');
const aiVisited = ref(false);
const aiBusy = ref(false);
const aiDirty = ref(false);

const openAIFill = () => {
  aiVisited.value = true;
  tab.value = 'ai';
};

const dayChoices = computed(() =>
  props.dayOptions.length
    ? props.dayOptions
    : [{ day: props.selectedDay || 1, title: `Day ${props.selectedDay || 1}` }]
);

const sourceJson = computed(() =>
  mode.value === 'day'
    ? buildDayItineraryJson(props.items, day.value)
    : buildFullItineraryJson(props.items)
);

const seedFromSource = () => {
  jsonText.value = JSON.stringify(sourceJson.value, null, 2);
  parseError.value = '';
};

const copyText = async (value, successMessage) => {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.setAttribute('readonly', 'readonly');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        if (!document.execCommand('copy')) throw new Error('Copy failed');
      } finally {
        textarea.remove();
      }
    }
    ElMessage.success(successMessage);
  } catch {
    ElMessage.error('複製失敗，請手動選取內容');
  }
};

const handleCopyJson = () => {
  copyText(jsonText.value, 'JSON 已複製');
};

const handleCopyWithPrompt = () => {
  const prompt = buildItineraryAIPrompt({
    mode: mode.value,
    day: day.value,
    jsonText: jsonText.value,
  });
  copyText(prompt, '已複製 AI 指令與 JSON');
};

const handleFormat = () => {
  try {
    const parsed = JSON.parse(jsonText.value);
    jsonText.value = JSON.stringify(parsed, null, 2);
    parseError.value = '';
  } catch (error) {
    parseError.value = error.message || 'JSON 格式錯誤';
    ElMessage.error('JSON 格式錯誤，請先修正');
  }
};

const handleApply = () => {
  try {
    const parsed = JSON.parse(jsonText.value);
    parseError.value = '';
    emit('apply-json', {
      mode: mode.value,
      day: day.value,
      payload: parsed,
    });
  } catch (error) {
    parseError.value = error.message || 'JSON 格式錯誤';
    ElMessage.error('JSON 格式錯誤，請先修正');
  }
};

watch(
  () => props.selectedDay,
  (value) => {
    if (value) day.value = value;
  }
);

watch(
  () => panelOpen.value,
  (value) => {
    if (value) {
      seedFromSource();
    } else {
      tab.value = 'json';
      aiVisited.value = false;
      aiDirty.value = false;
      aiBusy.value = false;
    }
  }
);

watch([mode, day], () => {
  if (panelOpen.value) seedFromSource();
});
</script>

<template>
  <button type="button" class="json-button shadow-sm" @click="panelOpen = true">
    <Braces :size="16" /> JSON 模式
  </button>

  <AdminDrawer
    v-model="panelOpen"
    title="行程 JSON"
    :subtitle="trip?.title || ''"
    :z-index="220"
    :dirty="aiDirty"
    :busy="aiBusy"
    :close-on-click-modal="false"
  >
    <div v-if="panelOpen" class="flex h-full min-h-0 flex-col">
      <nav
        aria-label="行程 JSON 模式"
        class="flex shrink-0 gap-2 border-b border-slate-200 bg-white p-3 sm:px-5"
      >
        <button
          type="button"
          class="json-button"
          :class="{ 'json-active': tab === 'json' }"
          :aria-pressed="tab === 'json'"
          @click="tab = 'json'"
        >
          <Braces :size="15" /> JSON 編輯
        </button>
        <button
          type="button"
          class="json-button"
          :class="{ 'json-active': tab === 'ai' }"
          :aria-pressed="tab === 'ai'"
          @click="openAIFill"
        >
          <Sparkles :size="15" /> AI 填入
        </button>
      </nav>

      <div v-show="tab === 'json'" class="flex min-h-0 flex-1 flex-col">
        <div class="flex min-h-0 flex-1 flex-col gap-3 p-4 sm:p-5">
          <div class="flex flex-wrap gap-2">
            <button
              type="button"
              class="json-button"
              :class="{ 'json-active': mode === 'day' }"
              :aria-pressed="mode === 'day'"
              @click="mode = 'day'"
            >
              單日
            </button>
            <button
              type="button"
              class="json-button"
              :class="{ 'json-active': mode === 'full' }"
              :aria-pressed="mode === 'full'"
              @click="mode = 'full'"
            >
              整份
            </button>
            <select
              v-if="mode === 'day'"
              v-model.number="day"
              aria-label="行程日期"
              class="json-button min-w-0 max-w-full"
            >
              <option
                v-for="option in dayChoices"
                :key="option.day"
                :value="option.day"
              >
                Day {{ option.day
                }}{{ option.title ? ' - ' + option.title : '' }}
              </option>
            </select>
          </div>

          <textarea
            v-model="jsonText"
            aria-label="行程 JSON"
            class="min-h-0 flex-1 resize-none rounded-xl border border-slate-200 bg-white p-3 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            spellcheck="false"
            placeholder="[ ]"
          ></textarea>
          <p v-if="parseError" role="alert" class="text-xs text-red-700">
            {{ parseError }}
          </p>
        </div>
        <footer
          class="admin-drawer-footer flex shrink-0 flex-wrap gap-2 border-t border-slate-200 bg-white p-4"
        >
          <button type="button" class="json-button" @click="seedFromSource">
            <RefreshCw :size="15" /> 重載
          </button>
          <button type="button" class="json-button" @click="handleFormat">
            <Wand2 :size="15" /> 格式化
          </button>
          <button type="button" class="json-button" @click="handleCopyJson">
            <Clipboard :size="15" /> 複製
          </button>
          <button
            type="button"
            class="json-button"
            @click="handleCopyWithPrompt"
          >
            <ClipboardCheck :size="15" /> 複製含 AI 指令
          </button>
          <button
            type="button"
            class="json-button json-primary sm:ml-auto"
            @click="handleApply"
          >
            <Check :size="16" /> 套用
          </button>
        </footer>
      </div>

      <AdminItineraryAIFill
        v-if="aiVisited"
        v-show="tab === 'ai'"
        :trip="trip"
        :items="items"
        :day-options="dayOptions"
        :disabled="aiDisabled"
        :copy-text="copyText"
        @update:dirty="aiDirty = $event"
        @update:busy="aiBusy = $event"
        @applied="emit('ai-applied', $event)"
      />
    </div>
  </AdminDrawer>
</template>

<style scoped>
.json-button {
  @apply inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100;
}

.json-button.json-active {
  @apply border-indigo-200 bg-indigo-50 text-indigo-700;
}

.json-button.json-primary {
  @apply border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700;
}
</style>
