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
  listView: { type: Boolean, default: false },
});

const emit = defineEmits(['update-items', 'select', 'locate']);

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
        class="flex cursor-pointer gap-2 px-3 py-2.5 transition sm:px-4"
        :class="
          selectedId === String(item.id)
            ? 'bg-indigo-50'
            : 'bg-white hover:bg-slate-50'
        "
        @click="emit('select', String(item.id))"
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
        <div class="min-w-0 flex-1">
          <div
            class="min-w-0 flex-1"
            :class="{ 'border-l border-slate-200 pl-2': item.parentId }"
          >
            <button
              type="button"
              class="max-w-full truncate rounded py-1 text-left text-sm font-bold text-slate-800 hover:text-indigo-700 focus-visible:outline-indigo-500"
              :title="item.location || '未命名地點'"
              :aria-label="`選擇 ${item.location || '未命名地點'}`"
              :aria-pressed="selectedId === String(item.id)"
              @click.stop="emit('select', String(item.id))"
            >
              {{ item.location || '未命名地點' }}
            </button>
            <div
              class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-slate-600"
            >
              <span v-if="!item.parentId" class="font-mono">
                {{ scheduledById[item.id]?.startTime || '--:--' }}
                <template v-if="listView"
                  >– {{ scheduledById[item.id]?.endTime || '--:--' }}</template
                >
              </span>
              <span
                v-if="Number(item.duration) > 0"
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
        </div>
        <button
          v-if="listView"
          type="button"
          class="flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-lg text-slate-500 hover:bg-white hover:text-indigo-700"
          title="在地圖設定位置"
          :aria-label="`在地圖設定 ${item.location || '未命名地點'} 的位置`"
          @click.stop="emit('locate', String(item.id))"
        >
          <MapPin :size="15" />
        </button>
      </article>
    </template>
  </draggable>
</template>
