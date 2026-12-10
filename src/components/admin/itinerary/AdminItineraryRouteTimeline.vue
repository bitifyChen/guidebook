<script setup>
import { computed } from 'vue';
import { CarFront, Clock3, GripVertical, MapPin } from 'lucide-vue-next';
import draggable from 'vuedraggable';
import { hasValidItineraryGeo } from '@/utils/itineraryRoute';

const props = defineProps({
  items: { type: Array, default: () => [] },
  scheduledItems: { type: Array, default: () => [] },
  routeSegments: { type: Array, default: () => [] },
  selectedId: { type: String, default: '' },
  editable: { type: Boolean, default: false },
});

const emit = defineEmits([
  'update-items',
  'update-item',
  'select',
  'edit',
  'locate',
]);

const draggableItems = computed({
  get: () => props.items,
  set: (value) => emit('update-items', value),
});

const scheduledById = computed(() =>
  Object.fromEntries(props.scheduledItems.map((item) => [item.id, item]))
);

const destinationById = computed(() =>
  Object.fromEntries(
    props.routeSegments.map(({ item, destinationItem }) => [
      item.id,
      destinationItem.location || '下一站',
    ])
  )
);

const updateField = (item, field, value) =>
  emit('update-item', { id: String(item.id), field, value });
</script>

<template>
  <draggable
    v-model="draggableItems"
    item-key="id"
    handle=".route-drag-handle"
    ghost-class="opacity-40"
    class="divide-y divide-slate-100"
  >
    <template #item="{ element: item, index }">
      <article
        class="flex gap-2 px-3 py-2.5 transition sm:px-4"
        :class="
          selectedId === String(item.id)
            ? 'bg-indigo-50'
            : 'bg-white hover:bg-slate-50'
        "
        @click="!editable && emit('select', String(item.id))"
      >
        <button
          type="button"
          title="拖曳排序"
          aria-label="拖曳排序"
          class="route-drag-handle flex w-5 shrink-0 cursor-grab items-center justify-center text-slate-300 active:cursor-grabbing"
          @click.stop
        >
          <GripVertical :size="16" />
        </button>
        <span
          class="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-black"
          :class="
            selectedId === String(item.id)
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-900 text-white'
          "
        >
          {{ index + 1 }}
        </span>
        <div
          class="min-w-0 flex-1"
          :class="{ 'sm:flex sm:items-center sm:gap-4': editable }"
        >
          <div
            class="min-w-0 flex-1"
            :class="{ 'border-l border-slate-200 pl-2': item.parentId }"
          >
            <button
              type="button"
              class="max-w-full truncate rounded py-1 text-left text-sm font-bold text-slate-800 hover:text-indigo-700 focus-visible:outline-indigo-500"
              :title="item.location || '未命名地點'"
              :aria-label="`${editable ? '完整編輯' : '選擇'} ${item.location || '未命名地點'}`"
              @click.stop="emit(editable ? 'edit' : 'select', String(item.id))"
            >
              {{ item.location || '未命名地點' }}
            </button>
            <div
              class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-slate-600"
            >
              <span v-if="!item.parentId" class="font-mono">
                {{ scheduledById[item.id]?.startTime || '--:--' }}
                <template v-if="editable"
                  >– {{ scheduledById[item.id]?.endTime || '--:--' }}</template
                >
              </span>
              <span
                v-if="!editable && Number(item.duration) > 0"
                class="inline-flex items-center gap-1"
              >
                <Clock3 :size="12" /> {{ item.duration }} 分鐘
              </span>
              <span
                class="inline-flex items-center gap-1"
                :class="
                  hasValidItineraryGeo(item)
                    ? 'text-emerald-700'
                    : 'text-amber-700'
                "
              >
                <MapPin :size="12" />
                {{ hasValidItineraryGeo(item) ? '已定位' : '待定位' }}
              </span>
            </div>
            <p
              v-if="destinationById[item.id]"
              class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] leading-4 text-slate-600"
            >
              <CarFront
                :size="13"
                aria-hidden="true"
                class="shrink-0 text-slate-400"
              />
              <span class="min-w-0 truncate" :title="destinationById[item.id]"
                >前往 {{ destinationById[item.id] }}</span
              >
              <span
                v-if="Number(item.nextDrive?.time) > 0"
                class="whitespace-nowrap font-bold"
              >
                {{ item.nextDrive.time }} 分鐘
              </span>
              <span
                v-if="Number(item.nextDrive?.km) > 0"
                class="whitespace-nowrap"
              >
                {{ item.nextDrive.km }} 公里
              </span>
              <span
                v-if="
                  !(
                    Number(item.nextDrive?.time) > 0 ||
                    Number(item.nextDrive?.km) > 0
                  )
                "
                class="whitespace-nowrap text-slate-500"
              >
                車程未設定
              </span>
            </p>
          </div>
          <div
            v-if="editable"
            class="mt-2 flex shrink-0 flex-wrap items-end gap-2 sm:mt-0"
          >
            <label
              v-if="!item.parentId"
              class="flex flex-col gap-1 text-[11px] font-bold text-slate-600"
            >
              停留（分）
              <input
                :value="item.duration"
                type="number"
                min="0"
                :aria-label="`${item.location || '未命名地點'} 停留分鐘`"
                class="h-9 w-[4.25rem] rounded-lg border border-slate-200 bg-white px-2 font-mono text-xs text-slate-800 sm:w-[4.75rem]"
                @input="
                  updateField(
                    item,
                    'duration',
                    $event.target.value === ''
                      ? ''
                      : Math.max(0, Number($event.target.value) || 0)
                  )
                "
              />
            </label>
            <label
              class="flex flex-col gap-1 text-[11px] font-bold text-slate-600"
            >
              指定抵達
              <input
                :value="item.fixedStartTime"
                type="time"
                :aria-label="`${item.location || '未命名地點'} 指定抵達`"
                class="h-9 w-[6.5rem] min-w-0 rounded-lg border border-slate-200 bg-white px-2 font-mono text-xs text-slate-800 sm:w-[7.25rem]"
                @input="
                  updateField(item, 'fixedStartTime', $event.target.value)
                "
              />
            </label>
            <button
              type="button"
              class="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700"
              title="在地圖設定位置"
              :aria-label="`在地圖設定 ${item.location || '未命名地點'} 的位置`"
              @click="emit('locate', String(item.id))"
            >
              <MapPin :size="15" />
            </button>
          </div>
        </div>
      </article>
    </template>
  </draggable>
</template>
