<script setup>
import { hasItineraryCoordinates, isHttpsUrl } from '@/utils/itineraryAIFill';

defineProps({
  days: { type: Array, required: true },
  excludedDays: { type: Array, default: () => [] },
  disabled: { type: Boolean, default: false },
});

const emit = defineEmits(['toggle-day']);
</script>

<template>
  <div class="space-y-3">
    <section
      v-for="(review, index) in days"
      :key="review.day"
      class="rounded-xl border border-slate-200 bg-white"
    >
      <header
        class="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-3 py-3"
      >
        <div>
          <h4 class="text-sm font-bold text-slate-900">
            D{{ review.day }}
            <span v-if="review.date" class="pl-1 font-medium text-slate-600">{{
              review.date
            }}</span>
          </h4>
          <p class="text-xs text-slate-600">
            新增 {{ review.created }} 筆 · 更新 {{ review.updated }} 筆 · 保留
            {{ review.kept }} 筆
          </p>
          <p
            v-if="review.withoutCoordinates"
            class="mt-1 text-xs font-medium text-amber-800"
          >
            {{ review.withoutCoordinates }} 筆待補座標
          </p>
        </div>
        <label
          class="inline-flex items-center gap-2 text-xs font-semibold text-slate-700"
        >
          <input
            type="checkbox"
            class="accent-indigo-600"
            :aria-label="`匯入 D${review.day}`"
            :checked="!excludedDays.includes(review.day)"
            :disabled="disabled"
            @change="emit('toggle-day', review.day)"
          />
          {{ excludedDays.includes(review.day) ? '已略過' : '納入匯入' }}
        </label>
      </header>
      <div
        v-if="!excludedDays.includes(review.day)"
        class="border-t border-slate-100"
      >
        <p
          v-if="review.start"
          class="px-3 pt-2 text-xs font-semibold text-slate-700"
        >
          起始時間會設為 {{ review.start }}
        </p>
        <ul
          v-if="review.warnings.length"
          class="mx-3 mt-2 space-y-1 rounded-lg bg-amber-50 p-2 text-xs text-amber-900"
        >
          <li
            v-for="(warning, warningIndex) in review.warnings"
            :key="warningIndex"
          >
            {{ warning }}
          </li>
        </ul>
        <details :open="index === 0 || review.warnings.length > 0">
          <summary
            class="cursor-pointer px-3 py-2 text-xs font-semibold text-indigo-700"
          >
            查看 {{ review.rows.length }} 筆變更
          </summary>
          <ul class="divide-y divide-slate-100 border-t border-slate-100">
            <li
              v-for="{ id, current, item, fields } in review.rows"
              :key="id"
              class="px-3 py-2.5"
            >
              <div class="flex flex-wrap items-baseline gap-x-2 text-sm">
                <span class="text-xs font-bold text-indigo-700">{{
                  current ? '更新' : '新增'
                }}</span>
                <span class="font-bold text-slate-900">{{
                  item.location
                }}</span>
                <span v-if="item.startTime" class="text-xs text-slate-600"
                  >{{ item.startTime }}–{{ item.endTime }}</span
                >
              </div>
              <p v-if="item.description" class="mt-1 text-xs text-slate-600">
                {{ item.description }}
              </p>
              <p
                v-if="
                  (item.type || 'point') === 'point' &&
                  !hasItineraryCoordinates(item.geo)
                "
                class="mt-1 text-xs text-amber-800"
              >
                待補座標
              </p>
              <p
                v-else-if="hasItineraryCoordinates(item.geo)"
                class="mt-1 text-xs text-slate-600"
              >
                座標 {{ item.geo.lat }}, {{ item.geo.lng }}
              </p>
              <a
                v-if="isHttpsUrl(item.map)"
                :href="item.map"
                target="_blank"
                rel="noopener noreferrer"
                class="mt-1 inline-block text-xs font-semibold text-indigo-700"
                >查看地圖</a
              >
              <details class="mt-1 text-xs text-slate-600">
                <summary class="cursor-pointer font-medium">
                  {{
                    current
                      ? `更新 ${Object.keys(fields).join('、')}`
                      : '查看匯入欄位'
                  }}
                </summary>
                <pre
                  class="mt-2 whitespace-pre-wrap break-all rounded-lg bg-slate-50 p-2"
                  >{{ JSON.stringify(fields, null, 2) }}</pre
                >
              </details>
            </li>
          </ul>
        </details>
      </div>
    </section>
  </div>
</template>
