import { effectScope } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTripCoverPreload } from '@/composables/useTripCoverPreload';
import { getTripCoverUrls } from '@/utils/itineraryCovers';
import { IMGBB_IMAGE_CACHE } from '@/utils/itineraryImageCache';

const cover = (name) => `https://i.ibb.co/trip/${name}.webp`;

describe('trip cover preload', () => {
  let scope;
  let images;
  let preload;
  let cached;

  beforeEach(() => {
    vi.useFakeTimers();
    images = [];
    cached = [];
    vi.stubGlobal('navigator', {
      onLine: true,
      serviceWorker: { controller: {} },
    });
    vi.stubGlobal('caches', {
      keys: async () => [IMGBB_IMAGE_CACHE],
      open: async () => ({ keys: async () => cached.map((url) => ({ url })) }),
    });
    vi.stubGlobal(
      'Image',
      class {
        constructor() {
          images.push(this);
        }
        removeAttribute() {
          this.src = '';
        }
      }
    );
    scope = effectScope();
    preload = scope.run(useTripCoverPreload);
  });

  afterEach(() => {
    scope.stop();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('prioritizes the entry day and deduplicates covers without queuing gallery photos', () => {
    const stop = {
      category: '景點',
      cover: 'hero.webp',
      images: ['gallery.webp'],
    };
    const lunch = { category: '餐飲', cover: 'lunch.webp' };
    expect(
      getTripCoverUrls(
        [{ cover: 'other-day.webp' }, lunch, stop],
        [lunch, stop],
        'overview.webp'
      )
    ).toEqual(['overview.webp', 'hero.webp', 'lunch.webp', 'other-day.webp']);
  });

  it('loads only missing covers, counts real successes and continues after skip', async () => {
    const covers = Array.from({ length: 9 }, (_, index) => cover(index));
    cached = covers.slice(0, 2);
    await preload.start(covers);
    expect(preload.isWaitingForCovers.value).toBe(true);
    expect(preload.readyCount.value).toBe(2);
    expect(preload.totalCount.value).toBe(9);
    expect(images.map((image) => image.src)).toEqual(covers.slice(2, 6));
    expect(images[0].fetchPriority).toBe('high');

    await vi.advanceTimersByTimeAsync(2000);
    expect(preload.readyCount.value).toBe(2);
    images[0].onload();
    await Promise.resolve();
    expect(preload.readyCount.value).toBe(3);
    expect(images[4].src).toBe(covers[6]);

    preload.skip();
    expect(preload.isWaitingForCovers.value).toBe(false);
    for (let index = 1; index < covers.length - 2; index++) {
      expect(images[index].src).toBe(covers[index + 2]);
      images[index].onload();
      await Promise.resolve();
    }
    expect(preload.readyCount.value).toBe(9);
  });

  it('automatically opens the app after the wait limit while slow requests continue', async () => {
    const covers = Array.from({ length: 15 }, (_, index) => cover(index));
    await preload.start(covers);
    await vi.advanceTimersByTimeAsync(11999);
    expect(preload.isWaitingForCovers.value).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    expect(preload.isWaitingForCovers.value).toBe(false);
    expect(images).toHaveLength(12);
    await vi.runAllTimersAsync();
    expect(images).toHaveLength(15);
    expect(preload.readyCount.value).toBe(0);
  });

  it('retries a managed image once and cancels old work on trip changes', async () => {
    await preload.start([cover('stop')]);
    images[0].onerror();
    await Promise.resolve();
    expect(images[1].src).toContain('_gb_retry=');
    await preload.start([cover('next')]);
    expect(images[1].src).toBe('');
    expect(preload.readyCount.value).toBe(0);
    images[2].onload();
    await vi.advanceTimersByTimeAsync(0);
    expect(preload.isWaitingForCovers.value).toBe(false);
  });

  it('opens immediately when all covers are cached', async () => {
    const covers = [cover('d1'), cover('d2')];
    cached = [covers[0], `${covers[1]}?_gb_image=retry-1000`];
    await preload.start(covers);
    expect(preload.readyCount.value).toBe(2);
    expect(preload.isWaitingForCovers.value).toBe(false);
    expect(images).toHaveLength(0);
  });

  it('opens immediately with no covers, no network or no service worker', async () => {
    await preload.start([]);
    expect(preload.isWaitingForCovers.value).toBe(false);
    vi.stubGlobal('navigator', { onLine: false });
    await preload.start([cover('offline')]);
    expect(preload.isWaitingForCovers.value).toBe(false);
    vi.stubGlobal('navigator', { onLine: true });
    await preload.start([cover('no-worker')]);
    expect(preload.isWaitingForCovers.value).toBe(false);
    expect(images).toHaveLength(0);
  });
});
