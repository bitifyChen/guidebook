<script setup>
import { ref } from 'vue';
import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus';
import { ChevronDown, Upload } from 'lucide-vue-next';

defineProps({
  isCheckingImages: { type: Boolean, default: false },
});

const emit = defineEmits([
  'open-import',
  'edit-json',
  'export',
  'import',
  'check-images',
]);
const backupFile = ref(null);

const handleCommand = (command) => {
  if (command === 'restore-backup') backupFile.value?.click();
  else emit(command);
};

const handleImport = (event) => {
  emit('import', event);
  event.target.value = '';
};
</script>

<template>
  <div class="flex flex-wrap gap-2 px-2">
    <button
      type="button"
      class="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-bold text-white hover:bg-indigo-700"
      @click="emit('open-import')"
    >
      <Upload :size="16" /> 匯入行程
    </button>
    <ElDropdown trigger="click" @command="handleCommand">
      <button
        type="button"
        class="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700"
      >
        更多 <ChevronDown :size="15" />
      </button>
      <template #dropdown>
        <ElDropdownMenu>
          <ElDropdownItem command="edit-json">進階 JSON 編輯</ElDropdownItem>
          <ElDropdownItem command="export">匯出行程備份</ElDropdownItem>
          <ElDropdownItem command="check-images" :disabled="isCheckingImages">
            {{ isCheckingImages ? '檢查中…' : '檢查全旅程圖片' }}
          </ElDropdownItem>
          <ElDropdownItem divided command="restore-backup"
            >從備份覆蓋</ElDropdownItem
          >
        </ElDropdownMenu>
      </template>
    </ElDropdown>
    <input
      ref="backupFile"
      type="file"
      accept=".json"
      aria-label="從備份覆蓋"
      class="hidden"
      @change="handleImport"
    />
  </div>
</template>
