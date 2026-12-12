<script setup>
import { onMounted, onUnmounted, computed, provide, ref, watch } from 'vue';
import { useTravelStore } from '@/store/travelStore';
import { useExpensesStore } from '@/store/expensesStore';
import { useParticipantsStore } from '@/store/participantsStore';
import { useTripStore } from '@/store/tripStore';
import IOSInstallPrompt from '@/components/IOSInstallPrompt.vue';
import dayjs from 'dayjs';

import { useRoute, useRouter } from 'vue-router';
import DefaultLayout from './layouts/default.vue';
import EmptyLayout from './layouts/empty.vue';
import AdminLayout from './layouts/admin.vue';
import { setupItinerarySyncSignals } from '@/utils/itinerarySyncSignal';
import PwaUpdatePrompt from '@/components/PwaUpdatePrompt.vue';
import { startPwaUpdateChecks } from '@/services/pwaUpdate';
import { tripEntryKey } from '@/services/tripEntry';
import { useTripCoverPreload } from '@/composables/useTripCoverPreload';
import {
  getItineraryOverviewHero,
  getTripCoverUrls,
} from '@/utils/itineraryCovers';

const route = useRoute();
const router = useRouter();

const currentLayout = computed(() => {
  const layout = route.meta.layout || 'default'; // Default to 'default' if not specified
  switch (layout) {
    case 'default':
      return DefaultLayout;
    case 'empty':
      return EmptyLayout;
    case 'admin':
      return AdminLayout;
    default:
      return DefaultLayout; // Fallback to default layout
  }
});

const travelStore = useTravelStore();
const expensesStore = useExpensesStore();
const participantsStore = useParticipantsStore();
const tripStore = useTripStore();
let frontendStoresReady;
let disposed = false;
let cleanupItinerarySyncSignals = () => {};
let cleanupPwaUpdateChecks = () => {};

let timer = null;
const isAppBooting = ref(true);
const isPreparingTrip = ref(false);
const hasOpenedApp = ref(false);
const isAdminLayout = computed(() => route.meta.layout === 'admin');
const {
  isWaitingForCovers,
  readyCount,
  totalCount,
  start: preloadCovers,
  skip: skipCoverLoading,
  stop: stopCoverLoading,
} = useTripCoverPreload();
const shouldShowAppBoot = computed(
  () =>
    (isAppBooting.value || isPreparingTrip.value || isWaitingForCovers.value) &&
    !isAdminLayout.value
);
watch(
  shouldShowAppBoot,
  (loading) => {
    if (!loading) hasOpenedApp.value = true;
  },
  { immediate: true }
);

const initFrontendStores = () => {
  if (isAdminLayout.value || !tripStore.currentTripId) return;
  if (!frontendStoresReady) {
    frontendStoresReady = travelStore.init();
    expensesStore.init();
    participantsStore.init();
  }
  return frontendStoresReady;
};

const prepareCurrentCovers = () => {
  const requestedDay = Number(route.query.day);
  const day = travelStore.config.some(({ day }) => day === requestedDay)
    ? requestedDay
    : travelStore.currentDay || 1;
  const overviewCover =
    route.path === '/'
      ? getItineraryOverviewHero(
          travelStore.allItinerary,
          travelStore.currentActivity,
          travelStore.nextActivity
        )?.cover
      : null;
  return preloadCovers(
    getTripCoverUrls(
      travelStore.itinerary,
      travelStore.getDayItinerary(day),
      overviewCover
    )
  );
};

provide(tripEntryKey, async ({ afterCovers } = {}) => {
  const tripId = tripStore.currentTripId;
  if (!tripId) return;

  isPreparingTrip.value = true;
  stopCoverLoading();
  try {
    participantsStore.clear();
    frontendStoresReady = travelStore.init();
    const participantsReady = participantsStore.init();
    expensesStore.init();
    await Promise.all([frontendStoresReady, participantsReady]);
    if (disposed || tripStore.currentTripId !== tripId) return;
    await router.replace('/');
    if (disposed || tripStore.currentTripId !== tripId) return;
    await prepareCurrentCovers();
  } finally {
    isPreparingTrip.value = false;
  }

  if (!afterCovers) return;
  if (isWaitingForCovers.value) {
    await new Promise((resolve) => {
      const stop = watch(isWaitingForCovers, (waiting) => {
        if (waiting) return;
        stop();
        resolve();
      });
    });
  }
  if (!disposed && tripStore.currentTripId === tripId) await afterCovers();
});

const updateAppTitle = () => {
  const appName = tripStore.currentTrip?.title || 'Guidebook';
  document.title = appName;
  const appleTitle = document.querySelector(
    'meta[name="apple-mobile-web-app-title"]'
  );
  if (appleTitle) appleTitle.setAttribute('content', appName);
};

onMounted(async () => {
  cleanupPwaUpdateChecks = startPwaUpdateChecks();
  timer = setInterval(() => travelStore.setNow(dayjs()), 30000);

  try {
    await router.isReady();
    if (disposed) return;
    await tripStore.init();
    if (disposed) return;
    updateAppTitle();
    setupItinerarySyncSignals({ travelStore, tripStore })
      .then((cleanup) => {
        if (disposed) cleanup();
        else cleanupItinerarySyncSignals = cleanup;
      })
      .catch((error) =>
        console.warn('Unable to initialize itinerary sync', error)
      );

    const tripId = tripStore.currentTripId;
    await initFrontendStores();
    if (
      disposed ||
      isAdminLayout.value ||
      !tripId ||
      tripStore.currentTripId !== tripId
    ) {
      return;
    }

    const isStandalone =
      navigator.standalone ||
      window.matchMedia('(display-mode: standalone)').matches;
    if (
      isStandalone &&
      route.fullPath.toLowerCase() === '/settings' &&
      travelStore.itinerary.length > 0
    ) {
      await router.replace('/');
      if (disposed || tripStore.currentTripId !== tripId) return;
    }

    await prepareCurrentCovers();
  } catch (error) {
    console.warn('Unable to prepare the trip', error);
  } finally {
    isAppBooting.value = false;
  }
});

watch(isAdminLayout, (isAdmin) => {
  if (isAdmin) stopCoverLoading();
  else if (!isAppBooting.value) initFrontendStores();
});
watch(() => tripStore.currentTripId, stopCoverLoading);

watch(() => tripStore.currentTrip?.title, updateAppTitle);

onUnmounted(() => {
  disposed = true;
  clearInterval(timer);
  cleanupItinerarySyncSignals();
  cleanupPwaUpdateChecks();
});
</script>

<template>
  <component
    :is="currentLayout"
    v-if="hasOpenedApp || !shouldShowAppBoot"
    :inert="shouldShowAppBoot || undefined"
  >
    <router-view v-slot="{ Component }">
      <Transition
        name="travel-page"
        :css="currentLayout === DefaultLayout"
        mode="out-in"
      >
        <KeepAlive include="Itinerary" :max="1">
          <component
            :is="Component"
            :key="
              route.path.toLowerCase() === '/itinerary'
                ? tripStore.currentTripId
                : undefined
            "
          />
        </KeepAlive>
      </Transition>
    </router-view>
  </component>
  <IOSInstallPrompt v-if="!isAdminLayout" />
  <PwaUpdatePrompt />
  <Transition name="boot-fade">
    <div v-if="shouldShowAppBoot" class="app-loading-screen">
      <div class="app-loading-card">
        <div class="app-loading-spinner" aria-hidden="true"></div>
        <div
          v-if="isAppBooting || isPreparingTrip"
          class="app-loading-text"
          role="status"
        >
          正在準備旅程
        </div>
        <div v-else class="app-loading-text">
          <span role="status">正在下載旅程封面</span>
          <span
            class="app-loading-progress"
            role="progressbar"
            aria-label="已準備封面張數"
            :aria-valuenow="readyCount"
            :aria-valuemax="totalCount"
          >
            {{ readyCount }} / {{ totalCount }}
          </span>
        </div>
        <button
          v-if="isWaitingForCovers && !isAppBooting && !isPreparingTrip"
          class="app-loading-skip"
          type="button"
          @click="skipCoverLoading"
        >
          略過載入
        </button>
      </div>
    </div>
  </Transition>
</template>

<style>
html,
body {
  width: 100%;
  overflow-x: hidden;
  overflow-y: auto;
}

.travel-page-enter-active,
.travel-page-leave-active {
  transition:
    opacity 180ms ease,
    transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
}

.travel-page-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.travel-page-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}

@media (prefers-reduced-motion: reduce) {
  .travel-page-enter-active,
  .travel-page-leave-active {
    transition: none;
  }
}

.app-loading-screen {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #136a70;
  color: #fff;
}

.app-loading-card {
  width: min(280px, calc(100vw - 48px));
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
  text-align: center;
}

.app-loading-text {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: rgba(255, 255, 255, 0.84);
}

.app-loading-progress {
  display: block;
  margin-top: 8px;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  letter-spacing: normal;
}

.app-loading-skip {
  min-height: 44px;
  padding: 0 20px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.55);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
}

.app-loading-spinner {
  width: 48px;
  height: 48px;
  border: 2px solid rgba(255, 255, 255, 0.24);
  border-top-color: #fff;
  border-radius: 999px;
  animation: app-loading-spin 1s linear infinite;
}

.boot-fade-leave-active {
  transition: opacity 0.2s ease;
}

.boot-fade-leave-to {
  opacity: 0;
}

@keyframes app-loading-spin {
  to {
    transform: rotate(360deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .app-loading-spinner {
    animation: none;
  }
}
</style>
