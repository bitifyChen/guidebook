<script setup>
import { onMounted, onUnmounted, computed, ref, watch } from 'vue';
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
let manifestObjectUrl = '';
let cleanupItinerarySyncSignals = () => {};
let cleanupPwaUpdateChecks = () => {};

let timer = null;
const isAppBooting = ref(true);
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
  () => (isAppBooting.value || isWaitingForCovers.value) && !isAdminLayout.value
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

const updateAppIdentity = () => {
  const appName = tripStore.currentTrip?.title || 'Guidebook';
  document.title = appName;
  const appleTitle = document.querySelector(
    'meta[name="apple-mobile-web-app-title"]'
  );
  if (appleTitle) appleTitle.setAttribute('content', appName);

  const manifest = {
    name: appName,
    short_name: appName.slice(0, 12),
    description: `${appName} 旅程手冊`,
    id: '/settings',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: '#136A70',
    background_color: '#136A70',
    icons: [
      { src: '/192.png', sizes: '192x192', type: 'image/png' },
      { src: '/512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
  const nextUrl = URL.createObjectURL(
    new Blob([JSON.stringify(manifest)], {
      type: 'application/manifest+json',
    })
  );
  let link = document.querySelector('link[rel="manifest"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'manifest';
    document.head.appendChild(link);
  }
  link.href = nextUrl;
  if (manifestObjectUrl) URL.revokeObjectURL(manifestObjectUrl);
  manifestObjectUrl = nextUrl;
};

onMounted(async () => {
  cleanupPwaUpdateChecks = startPwaUpdateChecks();
  timer = setInterval(() => travelStore.setNow(dayjs()), 30000);

  try {
    await router.isReady();
    if (disposed) return;
    await tripStore.init();
    if (disposed) return;
    updateAppIdentity();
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
      navigator.standalone || window.matchMedia('(display-mode: standalone)').matches;
    if (
      isStandalone &&
      route.fullPath.toLowerCase() === '/settings' &&
      travelStore.itinerary.length > 0
    ) {
      await router.replace('/');
      if (disposed || tripStore.currentTripId !== tripId) return;
    }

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
    await preloadCovers(
      getTripCoverUrls(
        travelStore.itinerary,
        travelStore.getDayItinerary(day),
        overviewCover
      )
    );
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

watch(
  () => tripStore.currentTrip?.title,
  () => updateAppIdentity()
);

onUnmounted(() => {
  disposed = true;
  clearInterval(timer);
  cleanupItinerarySyncSignals();
  cleanupPwaUpdateChecks();
  if (manifestObjectUrl) URL.revokeObjectURL(manifestObjectUrl);
});
</script>

<template>
  <component :is="currentLayout" v-if="!shouldShowAppBoot">
    <router-view />
  </component>
  <IOSInstallPrompt v-if="!isAdminLayout" />
  <PwaUpdatePrompt />
  <Transition name="boot-fade">
    <div v-if="shouldShowAppBoot" class="app-loading-screen">
      <div class="app-loading-card">
        <div class="app-loading-spinner" aria-hidden="true"></div>
        <div v-if="isAppBooting" class="app-loading-text" role="status">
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
          v-if="isWaitingForCovers && !isAppBooting"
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
