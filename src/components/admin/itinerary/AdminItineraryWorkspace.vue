<script setup>
import { appAlert, appConfirm } from '@/services/dialog';
import { useWorkspaceGuard } from '@/composables/useWorkspaceGuard';
import { computed, onMounted, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { useTravelStore } from '@/store/travelStore';
import { useTripStore } from '@/store/tripStore';
import {
  patchItineraryItem,
  getItinerary,
  bulkUpdateItinerary,
  bulkUpdateItineraryDay,
  bulkPatchItineraryCoordinates,
  patchDayConfig,
} from '@/api/itinerary';
import { sendItinerarySyncSignal } from '@/api/notifications';
import { getDrivingRouteDistance } from '@/api/routeDistance';
import AdminItineraryJsonAssistant from '@/components/admin/itinerary/AdminItineraryJsonAssistant.vue';
import AdminItineraryGeoAssistant from '@/components/admin/itinerary/AdminItineraryGeoAssistant.vue';
import AdminItineraryToolbar from '@/components/admin/itinerary/AdminItineraryToolbar.vue';
import AdminItineraryDaySection from '@/components/admin/itinerary/AdminItineraryDaySection.vue';
import AdminItineraryDayStartDrawer from '@/components/admin/itinerary/AdminItineraryDayStartDrawer.vue';
import AdminItineraryRoutePlannerDrawer from '@/components/admin/itinerary/AdminItineraryRoutePlannerDrawer.vue';
import { getItineraryCategoryLabel } from '@/constants/itineraryOptions';
import { sanitizeItineraryJsonItems } from '@/utils/itineraryJsonAssistant';
import {
  buildItineraryRouteSegments,
  getMissingRouteCoordinateItems,
  validateCoordinateAssistantPayload,
} from '@/utils/itineraryRoute';
import {
  attachDescendantsToMovedParent,
  collectItineraryDescendants,
} from '@/utils/itineraryDrag';
import { Save } from 'lucide-vue-next';

const travelStore = useTravelStore();
const tripStore = useTripStore();

const localItinerary = ref([]);
const hasChanges = ref(false);
useWorkspaceGuard({
  dirty: () => hasChanges.value,
  busy: () =>
    routePlanner.value.saving ||
    geoAssistant.value.isSaving ||
    dayStartDrawer.value.isSaving,
});
const isCheckingImages = ref(false);
const jsonAssistantOpen = ref(false);
const jsonAssistantMode = ref('ai');
const openJsonAssistant = (mode) => {
  jsonAssistantMode.value = mode;
  jsonAssistantOpen.value = true;
};
const routeCalculatingDay = ref(null);
const dragContext = ref(null);
const geoAssistant = ref({
  open: false,
  day: null,
  items: [],
  isSaving: false,
});
const dayStartDrawer = ref({
  open: false,
  day: null,
  start: '09:00',
  isSaving: false,
});
const routePlanner = ref({
  open: false,
  session: 0,
  day: 1,
  items: [],
  startTime: '09:00',
  saving: false,
  selectedItemId: '',
});

const jsonDayOptions = computed(() =>
  travelStore.config.map((entry) => ({
    day: Number(entry.day),
    title: entry.title || entry.date || '',
    date: entry.date,
    start: entry.start,
  }))
);

const emitItinerarySyncSignal = (item, reason = 'itineraryUpdated') => {
  if (tripStore.currentTrip?.status !== 'active') {
    return Promise.resolve({ skipped: true, reason: 'trip-not-active' });
  }
  return sendItinerarySyncSignal({
    tripId: tripStore.currentTripId,
    day: item?.day || travelStore.selectedDay,
    reason,
  });
};

const checkImageLink = (url) => {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
    setTimeout(() => resolve(false), 8000); // 8秒超時
  });
};

const handleCheckImages = async () => {
  if (isCheckingImages.value) return;

  isCheckingImages.value = true;
  const allItems = localItinerary.value.flatMap((day) => day.items);
  let errorCount = 0;

  for (const item of allItems) {
    const urlsToCheck = [];
    if (item.cover) urlsToCheck.push(item.cover);
    if (item.images && item.images.length > 0) {
      urlsToCheck.push(...item.images);
    }

    if (urlsToCheck.length === 0) continue;

    travelStore.setImageStatus(item.id, 'loading');

    try {
      const results = await Promise.all(
        urlsToCheck.map((url) => checkImageLink(url))
      );
      const allOk = results.every((res) => res === true);
      travelStore.setImageStatus(item.id, allOk ? 'ok' : 'error');
      if (!allOk) errorCount++;
    } catch (e) {
      travelStore.setImageStatus(item.id, 'error');
      errorCount++;
    }
  }

  isCheckingImages.value = false;
  if (errorCount > 0) {
    await appAlert(
      `檢查完成！發現 ${errorCount} 個行程的圖片連結異常，請點擊異常項目進行修復。`
    );
  } else {
    await appAlert('檢查完成！所有圖片連結皆正常。');
  }
};

onMounted(async () => {
  await travelStore.init();
  initLocalItinerary();
});

const initLocalItinerary = () => {
  const days = [];
  const daysCount = travelStore.config.length || 5;
  for (let d = 1; d <= daysCount; d++) {
    days.push({
      day: d,
      items: travelStore.itinerary
        .filter((i) => i.day === d)
        .sort((a, b) => a.order - b.order)
        .map((item) => ({
          ...item,
          map: item.map || item.geo?.mapUrl || '',
          geo: {
            lat: item.geo?.lat ?? null,
            lng: item.geo?.lng ?? null,
            ...(item.geo?.placeId ? { placeId: item.geo.placeId } : {}),
          },
          nextDrive: item.nextDrive || { time: 0, km: '' },
        })),
    });
  }
  localItinerary.value = days;
  hasChanges.value = false;
};

// 監聽 store 資料變化 (例如匯入後)，如果沒有未儲存的變動就重新初始化
watch(
  () => [travelStore.itinerary, travelStore.config],
  () => {
    if (!hasChanges.value) {
      initLocalItinerary();
    }
  },
  { deep: true }
);

const handleDragStart = ({ item }) => {
  if (!item?.id) {
    dragContext.value = null;
    return;
  }
  const allItems = localItinerary.value.flatMap((group) => group.items);
  dragContext.value = {
    itemId: item.id,
    descendants: collectItineraryDescendants(allItems, item.id),
  };
};

const onDragEnd = () => {
  if (dragContext.value?.descendants?.length) {
    attachDescendantsToMovedParent(
      localItinerary.value,
      dragContext.value.itemId,
      dragContext.value.descendants
    );
  }
  dragContext.value = null;
  hasChanges.value = true;
};

const updateDayItems = (dayGroup, items) => {
  dayGroup.items = items;
  hasChanges.value = true;
};

const handleSaveOrder = async () => {
  if (!(await appConfirm('確定要更新行程排序嗎？'))) return;

  const flattened = [];
  localItinerary.value.forEach((dayGroup) => {
    dayGroup.items.forEach((item, index) => {
      const saveItem = { ...item };
      // 如果是副本（暫時 ID），移除 ID 讓 Firebase 自動生成
      if (saveItem.id && saveItem.id.toString().startsWith('temp-')) {
        delete saveItem.id;
      }

      flattened.push({
        ...saveItem,
        day: dayGroup.day,
        order: index + 1,
      });
    });
  });

  try {
    await bulkUpdateItinerary(flattened);
    await travelStore.init();
    hasChanges.value = false;
    initLocalItinerary(); // 明確重新初始化，將 temp ID 替換為真實 ID
    try {
      await emitItinerarySyncSignal(
        { day: travelStore.selectedDay, location: '行程' },
        'order-updated'
      );
    } catch (syncError) {
      console.error('Itinerary sync signal failed:', syncError);
    }
    await appAlert('行程排序已更新。');
  } catch (err) {
    await appAlert('儲存失敗：' + err.message);
  }
};

const handleEditItem = (item, dayGroup) => {
  if (dayGroup) openRoutePlanner(dayGroup, item.id);
};

// 匯出 JSON
const handleExport = () => {
  // 複製一份並排序，同時移除不需要手動編輯的欄位
  const cleanData = [...travelStore.itinerary]
    .sort((a, b) => {
      if (a.day !== b.day) return a.day - b.day;
      return a.order - b.order;
    })
    .map(({ updatedAt, startTime, endTime, ...rest }) => rest);

  const data = JSON.stringify(cleanData, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `itinerary_backup_${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

const confirmJsonSync = async (items, day, title) => {
  const expectedTripId = tripStore.currentTripId;
  const { data } = await getItinerary();
  const retained = new Set(items.map(({ id }) => id).filter(Boolean));
  const removed = data.filter(
    (item) =>
      (day == null || Number(item.day) === Number(day)) &&
      !retained.has(item.id)
  );
  const scope = day == null ? '這趟旅程' : `Day ${day}`;
  const removalPreview = removed.length
    ? [
        `將移除 ${removed.length} 筆行程`,
        ...removed.map(
          (item) => `D${item.day} · ${item.location || '未命名行程'}`
        ),
      ]
    : ['移除 0 筆'];
  const confirmed = await appConfirm(
    [`${scope}將同步 ${items.length} 筆行程。`, ...removalPreview].join('\n'),
    { title, danger: removed.length > 0, confirmButtonText: '確認覆蓋' }
  );
  return confirmed
    ? { expectedTripId, expectedRemovedIds: removed.map(({ id }) => id) }
    : null;
};

// 從備份覆蓋行程
const handleImport = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const json = JSON.parse(e.target.result);
      if (!Array.isArray(json)) throw new Error('格式錯誤：必須是陣列');

      const confirmed = await confirmJsonSync(json, null, '從備份覆蓋');
      if (!confirmed) return;

      const res = await bulkUpdateItinerary(json, confirmed);
      await appAlert(
        `同步成功！更新/新增了 ${res.updated} 個項目，刪除了 ${res.deleted} 個項目。`
      );
      await travelStore.init(); // 重新整理資料
      try {
        await emitItinerarySyncSignal(
          { day: travelStore.selectedDay, location: '行程' },
          'json-import'
        );
      } catch (syncError) {
        console.error('Itinerary sync signal failed:', syncError);
      }
    } catch (err) {
      await appAlert('匯入失敗：' + err.message);
    }
  };
  reader.readAsText(file);
  event.target.value = ''; // 清空 input
};

const handleApplyJson = async ({ mode, day, payload }) => {
  try {
    const { items, warnings } = sanitizeItineraryJsonItems(payload, {
      mode,
      day,
    });
    if (warnings.length) {
      ElMessage.warning(warnings.join('；'));
    }

    const confirmed = await confirmJsonSync(
      items,
      mode === 'day' ? day : null,
      '套用 JSON 編輯'
    );
    if (!confirmed) return;

    const result =
      mode === 'full'
        ? await bulkUpdateItinerary(items, confirmed)
        : await bulkUpdateItineraryDay(day, items, confirmed);

    await travelStore.init();
    initLocalItinerary();
    hasChanges.value = false;
    jsonAssistantOpen.value = false;

    try {
      await emitItinerarySyncSignal(
        {
          day: mode === 'day' ? day : travelStore.selectedDay,
          location: '行程',
        },
        mode === 'day' ? 'json-day-applied' : 'json-full-applied'
      );
    } catch (syncError) {
      console.error('Itinerary sync signal failed:', syncError);
    }

    ElMessage.success(
      `JSON 已套用，更新 ${result.updated} 筆，刪除 ${result.deleted} 筆。`
    );
  } catch (error) {
    ElMessage.error(`JSON 套用失敗：${error.message}`);
  }
};

const handleAIFillApplied = async ({ created, updated }) => {
  jsonAssistantOpen.value = false;
  await travelStore.init({ force: true });
  initLocalItinerary();
  if (travelStore.loadError) {
    ElMessage.warning('AI 行程已套用，請重新載入以查看最新資料。');
  } else {
    ElMessage.success(
      `AI 行程已套用，新增 ${created} 筆，更新 ${updated} 筆。`
    );
  }

  await emitItinerarySyncSignal(
    { day: travelStore.selectedDay, location: '行程' },
    'ai-itinerary-applied'
  ).catch((error) => console.error('Itinerary sync signal failed:', error));
};

const calculateDayRoutes = async (dayGroup) => {
  const segments = buildItineraryRouteSegments(dayGroup.items).filter(
    (segment) =>
      segment.item?.id && !segment.item.id.toString().startsWith('temp-')
  );
  routeCalculatingDay.value = dayGroup.day;
  let updatedCount = 0;
  try {
    for (const segment of segments) {
      const distance = await getDrivingRouteDistance(
        segment.origin,
        segment.destination
      );
      const nextDrive = {
        ...(segment.item.nextDrive || {}),
        time: distance.minutes,
        km: distance.km,
      };
      await patchItineraryItem(segment.item.id, { nextDrive });
      segment.item.nextDrive = nextDrive;
      updatedCount += 1;
    }

    await travelStore.init();
    initLocalItinerary();
    await emitItinerarySyncSignal(
      { day: dayGroup.day },
      'route-distance-updated'
    ).catch((error) => console.error('Itinerary sync signal failed:', error));
    ElMessage.success(`本日行車時間已更新 ${updatedCount} 段。`);
  } catch (error) {
    ElMessage.error(`OSRM 計算失敗，既有行車時間已保留：${error.message}`);
  } finally {
    routeCalculatingDay.value = null;
  }
};

const handleCalculateDayRoutes = async (dayGroup) => {
  if (!dayGroup?.items?.length || routeCalculatingDay.value) return;
  const missingItems = getMissingRouteCoordinateItems(dayGroup.items);
  if (missingItems.length) {
    geoAssistant.value = {
      open: true,
      day: dayGroup.day,
      items: missingItems,
      isSaving: false,
    };
    return;
  }
  await calculateDayRoutes(dayGroup);
};

const handleApplyCoordinates = async (payload) => {
  geoAssistant.value.isSaving = true;
  try {
    const updates = validateCoordinateAssistantPayload(
      payload,
      geoAssistant.value.items
    );
    await bulkPatchItineraryCoordinates(updates);
    await travelStore.init();
    initLocalItinerary();
    const dayGroup = localItinerary.value.find(
      (entry) => Number(entry.day) === Number(geoAssistant.value.day)
    );
    geoAssistant.value.open = false;
    if (dayGroup) await calculateDayRoutes(dayGroup);
  } catch (error) {
    ElMessage.error(`座標套用失敗：${error.message}`);
  } finally {
    geoAssistant.value.isSaving = false;
  }
};

const openDayStartDrawer = (day) => {
  const config = travelStore.config.find(
    (entry) => Number(entry.day) === Number(day)
  );
  dayStartDrawer.value = {
    open: true,
    day,
    start: config?.start || '09:00',
    isSaving: false,
  };
};

const openRoutePlanner = (dayGroup, selectedItemId = '') => {
  if (hasChanges.value) {
    ElMessage.warning('請先儲存目前的排序變更，再開啟地圖編排。');
    return;
  }
  const config = travelStore.config.find(
    (entry) => Number(entry.day) === Number(dayGroup.day)
  );
  routePlanner.value = {
    open: true,
    session: routePlanner.value.session + 1,
    day: Number(dayGroup.day),
    items: dayGroup.items,
    startTime: config?.start || '09:00',
    saving: false,
    selectedItemId: String(selectedItemId || ''),
  };
};

const closeRoutePlanner = () => {
  routePlanner.value.open = false;
};

const handleSaveRoutePlanner = async ({ day, items }) => {
  if (routePlanner.value.saving) return;
  routePlanner.value.saving = true;
  try {
    const payload = items.map((item) => {
      const cleanItem = { ...item };
      if (
        cleanItem.id &&
        (String(cleanItem.id).startsWith('route-temp-') ||
          String(cleanItem.id).startsWith('temp-'))
      ) {
        delete cleanItem.id;
      }
      cleanItem.geo = {
        lat: item.geo?.lat ?? null,
        lng: item.geo?.lng ?? null,
        ...(item.geo?.placeId ? { placeId: item.geo.placeId } : {}),
      };
      delete cleanItem.geo.mapUrl;
      delete cleanItem.startTime;
      delete cleanItem.endTime;
      delete cleanItem.scheduledStartTime;
      delete cleanItem.scheduledEndTime;
      return cleanItem;
    });
    const result = await bulkUpdateItineraryDay(day, payload);
    await travelStore.init();
    initLocalItinerary();
    hasChanges.value = false;
    closeRoutePlanner();
    await emitItinerarySyncSignal(
      { day, location: '行程' },
      'route-planner-updated'
    ).catch((error) => console.error('Itinerary sync signal failed:', error));
    ElMessage.success(
      `Day ${day} 已儲存，更新 ${result.updated} 筆，刪除 ${result.deleted} 筆。`
    );
  } catch (error) {
    ElMessage.error(`地圖編排儲存失敗：${error.message}`);
  } finally {
    routePlanner.value.saving = false;
  }
};

const saveDayStart = async () => {
  if (!dayStartDrawer.value.start) return;
  dayStartDrawer.value.isSaving = true;
  try {
    const list = travelStore.config.map((entry) =>
      Number(entry.day) === Number(dayStartDrawer.value.day)
        ? { ...entry, start: dayStartDrawer.value.start }
        : { ...entry }
    );
    await patchDayConfig('dayConfigs', { list });
    await travelStore.init();
    initLocalItinerary();
    await emitItinerarySyncSignal(
      { day: dayStartDrawer.value.day },
      'day-start-updated'
    ).catch((error) => console.error('Itinerary sync signal failed:', error));
    dayStartDrawer.value.open = false;
    ElMessage.success('本日起始時間已更新');
  } catch (error) {
    ElMessage.error(`起始時間更新失敗：${error.message}`);
  } finally {
    dayStartDrawer.value.isSaving = false;
  }
};
</script>

<template>
  <div class="bg-slate-50 pb-24">
    <main class="space-y-6 p-3 sm:p-5">
      <AdminItineraryToolbar
        :is-checking-images="isCheckingImages"
        @open-import="openJsonAssistant('ai')"
        @edit-json="openJsonAssistant('json')"
        @export="handleExport"
        @import="handleImport"
        @check-images="handleCheckImages"
      />
      <AdminItineraryJsonAssistant
        v-model:open="jsonAssistantOpen"
        :entry-mode="jsonAssistantMode"
        :items="travelStore.itinerary"
        :day-options="jsonDayOptions"
        :selected-day="travelStore.selectedDay"
        :trip="tripStore.currentTrip"
        :ai-disabled="hasChanges || travelStore.isLoading"
        @apply-json="handleApplyJson"
        @ai-applied="handleAIFillApplied"
      />

      <AdminItineraryDaySection
        v-for="dayGroup in localItinerary"
        :key="dayGroup.day"
        :day-group="dayGroup"
        :start-time="
          travelStore.config.find(
            (entry) => Number(entry.day) === Number(dayGroup.day)
          )?.start || '--:--'
        "
        :calculating="routeCalculatingDay === dayGroup.day"
        :scheduled-items="travelStore.getDayItinerary(Number(dayGroup.day))"
        :image-status="travelStore.imageStatus"
        @update-items="updateDayItems(dayGroup, $event)"
        @reorder="onDragEnd"
        @drag-start="handleDragStart"
        @edit-item="handleEditItem($event, dayGroup)"
        @edit-start="openDayStartDrawer(dayGroup.day)"
        @calculate-routes="handleCalculateDayRoutes(dayGroup)"
        @open-route-planner="openRoutePlanner(dayGroup)"
      />
    </main>

    <!-- 浮動儲存按鈕 -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="transform translate-y-20 opacity-0"
      enter-to-class="transform translate-y-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="transform translate-y-0 opacity-100"
      leave-to-class="transform translate-y-20 opacity-0"
    >
      <div
        v-if="hasChanges"
        class="fixed bottom-10 left-0 right-0 flex justify-center z-50 px-6"
      >
        <button
          @click="handleSaveOrder"
          class="bg-orange-600 text-white px-8 py-4 rounded-full shadow-2xl font-black flex items-center gap-3 hover:bg-orange-700 active:scale-95 transition-all w-full max-w-xs justify-center"
        >
          <Save :size="20" />
          <span>儲存更新排序</span>
        </button>
      </div>
    </Transition>

    <AdminItineraryGeoAssistant
      v-model:open="geoAssistant.open"
      :items="geoAssistant.items"
      :is-saving="geoAssistant.isSaving"
      @apply="handleApplyCoordinates"
    />

    <AdminItineraryDayStartDrawer
      v-model:open="dayStartDrawer.open"
      v-model:start="dayStartDrawer.start"
      :day="dayStartDrawer.day"
      :is-saving="dayStartDrawer.isSaving"
      @save="saveDayStart"
    />

    <AdminItineraryRoutePlannerDrawer
      v-model:open="routePlanner.open"
      :session="routePlanner.session"
      :day="routePlanner.day"
      :items="routePlanner.items"
      :start-time="routePlanner.startTime"
      :saving="routePlanner.saving"
      :selected-item-id="routePlanner.selectedItemId"
      @save="handleSaveRoutePlanner"
    />
  </div>
</template>
