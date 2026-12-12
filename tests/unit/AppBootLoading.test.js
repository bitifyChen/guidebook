import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { inject, onMounted } from 'vue';
import App from '@/App.vue';
import { IMGBB_IMAGE_CACHE } from '@/utils/itineraryImageCache';
import { tripEntryKey } from '@/services/tripEntry';

const { tripStore, travelStore, expensesStore, participantsStore } = vi.hoisted(
  () => ({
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
    expensesStore: { init: vi.fn() },
    participantsStore: { init: vi.fn(), clear: vi.fn() },
  })
);

vi.mock('@/store/tripStore', () => ({ useTripStore: () => tripStore }));
vi.mock('@/store/travelStore', () => ({ useTravelStore: () => travelStore }));
vi.mock('@/store/expensesStore', () => ({
  useExpensesStore: () => expensesStore,
}));
vi.mock('@/store/participantsStore', () => ({
  useParticipantsStore: () => participantsStore,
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
    expect(wrapper.get('.travel-page').text()).toBe(expected);
    expect(wrapper.find('.app-loading-screen').exists()).toBe(false);

    await router.push('/settings');
    expect(wrapper.get('.travel-page').text()).toBe('我的');
  }
);

it('preserves the itinerary cover element when switching to the wallet and back', async () => {
  travelStore.init.mockResolvedValue(undefined);
  const mounted = vi.fn();
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/itinerary',
        component: {
          name: 'Itinerary',
          setup() {
            onMounted(mounted);
          },
          template: '<img alt="北海道封面" src="/cover.webp">',
        },
      },
      { path: '/wallet', component: { template: '<div>記帳</div>' } },
    ],
  });
  await router.push('/itinerary');
  wrapper = mount(App, { global: { plugins: [router] } });
  await flushPromises();
  const cover = wrapper.get('img').element;
  await router.push('/wallet');
  expect(wrapper.text()).toContain('記帳');
  await router.push('/itinerary');
  expect(wrapper.get('img').element).toBe(cover);
  expect(mounted).toHaveBeenCalledTimes(1);
});

it('reuses the full screen after verification and opens the trip before wallet data is ready', async () => {
  travelStore.init.mockResolvedValue(undefined);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div>北海道概覽</div>' } },
      {
        path: '/settings',
        component: {
          setup: () => ({ enterTrip: inject(tripEntryKey) }),
          template: '<button @click="enterTrip()">完成驗證</button>',
        },
      },
    ],
  });
  await router.push('/settings');
  wrapper = mount(App, { global: { plugins: [router] } });
  await flushPromises();

  let finishItinerary;
  travelStore.init.mockReturnValueOnce(
    new Promise((resolve) => {
      finishItinerary = resolve;
    })
  );
  expensesStore.init.mockReturnValueOnce(new Promise(() => {}));
  await wrapper.get('main button').trigger('click');
  expect(wrapper.get('.app-loading-screen').text()).toContain('正在準備旅程');
  expect(wrapper.get('.frontend-shell').attributes('inert')).toBeDefined();
  expect(participantsStore.init).toHaveBeenCalledTimes(2);

  finishItinerary();
  await flushPromises();
  expect(wrapper.get('.travel-page').text()).toBe('北海道概覽');
  expect(wrapper.find('.app-loading-screen').exists()).toBe(false);
});
