import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import App from '@/App.vue';
import { IMGBB_IMAGE_CACHE } from '@/utils/itineraryImageCache';

const { tripStore, travelStore } = vi.hoisted(() => ({
  tripStore: {
    currentTripId: 'trip',
    currentTrip: { title: '北海道' },
    init: vi.fn(),
  },
  travelStore: {
    init: vi.fn(),
    setNow: vi.fn(),
    currentDay: 1,
    config: [{ day: 1 }],
    itinerary: [{ cover: 'https://i.ibb.co/trip/cover.webp' }],
    allItinerary: [],
    getDayItinerary: () => [{ cover: 'https://i.ibb.co/trip/cover.webp' }],
  },
}));

vi.mock('@/store/tripStore', () => ({ useTripStore: () => tripStore }));
vi.mock('@/store/travelStore', () => ({ useTravelStore: () => travelStore }));
vi.mock('@/store/expensesStore', () => ({
  useExpensesStore: () => ({ init() {} }),
}));
vi.mock('@/store/participantsStore', () => ({
  useParticipantsStore: () => ({ init() {} }),
}));
vi.mock('@/layouts/default.vue', () => ({
  default: { template: '<main><slot /></main>' },
}));
vi.mock('@/layouts/admin.vue', () => ({
  default: { template: '<main><slot /></main>' },
}));
vi.mock('@/components/PwaUpdatePrompt.vue', () => ({
  default: { template: '<div />' },
}));
vi.mock('@/components/IOSInstallPrompt.vue', () => ({
  default: { template: '<div />' },
}));
vi.mock('@/services/pwaUpdate', () => ({
  startPwaUpdateChecks: () => () => {},
}));
vi.mock('@/utils/itinerarySyncSignal', () => ({
  setupItinerarySyncSignals: async () => () => {},
}));

let wrapper;
afterEach(() => {
  wrapper?.unmount();
  vi.unstubAllGlobals();
  document.querySelector('link[rel="manifest"]')?.remove();
});

it('offers skip after itinerary data resolves and mounts the destination without waiting for its cover', async () => {
  let finishItinerary;
  let image;
  vi.stubGlobal('navigator', {
    onLine: true,
    serviceWorker: { controller: {} },
  });
  vi.stubGlobal('caches', { keys: async () => [] });
  travelStore.init.mockReturnValue(
    new Promise((resolve) => {
      finishItinerary = resolve;
    })
  );
  vi.stubGlobal(
    'Image',
    class {
      constructor() {
        image = this;
      }
      removeAttribute() {}
    }
  );
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/itinerary', component: { template: '<div>Day 1 行程</div>' } },
    ],
  });
  await router.push('/itinerary');
  wrapper = mount(App, { global: { plugins: [router] } });
  await flushPromises();

  expect(wrapper.text()).toContain('正在準備旅程');
  expect(wrapper.text()).not.toContain('略過載入');
  expect(wrapper.text()).not.toContain('Day 1 行程');
  expect(image).toBeUndefined();

  finishItinerary();
  await flushPromises();
  expect(wrapper.text()).toContain('正在下載旅程封面');
  expect(wrapper.get('[role="progressbar"]').text()).toBe('0 / 1');
  expect(image.src).toBe('https://i.ibb.co/trip/cover.webp');
  await wrapper.get('.app-loading-skip').trigger('click');

  expect(wrapper.text()).toContain('Day 1 行程');
  expect(wrapper.find('.app-loading-screen').exists()).toBe(false);
  expect(typeof image.onload).toBe('function');
  image.onload();
  await flushPromises();
  expect(wrapper.text()).toContain('Day 1 行程');
});

it.each([
  { standalone: true, expected: '概覽' },
  { standalone: false, expected: '我的' },
])(
  'opens the right page from the old settings entry when standalone=$standalone',
  async ({ standalone, expected }) => {
    travelStore.init.mockResolvedValue(undefined);
    vi.stubGlobal('navigator', {
      standalone,
      onLine: true,
      serviceWorker: { controller: {} },
    });
    vi.stubGlobal('caches', {
      keys: async () => [IMGBB_IMAGE_CACHE],
      open: async () => ({
        keys: async () => [{ url: travelStore.itinerary[0].cover }],
      }),
    });
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: { template: '<div>概覽</div>' } },
        { path: '/settings', component: { template: '<div>我的</div>' } },
      ],
    });
    await router.push('/settings');
    wrapper = mount(App, { global: { plugins: [router] } });
    await flushPromises();
    expect(wrapper.text()).toBe(expected);
    expect(wrapper.find('.app-loading-screen').exists()).toBe(false);

    await router.push('/settings');
    expect(wrapper.text()).toBe('我的');
  }
);
