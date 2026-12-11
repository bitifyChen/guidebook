import { effectScope } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTripCoverPreload } from '@/composables/useTripCoverPreload';
import { getTripCoverUrls } from '@/utils/itineraryCovers';

describe('trip cover preload', () => {
  let scope;
  let images;
  let preload;

  beforeEach(() => {
    vi.useFakeTimers();
    images = [];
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

  it('updates the estimate from completed downloads and continues after skip', async () => {
    const covers = Array.from(
      { length: 9 },
      (_, index) => `cover-${index}.webp`
    );
    const allDone = preload.start(covers);
    expect(preload.isWaitingForCovers.value).toBe(true);
    expect(preload.secondsRemaining.value).toBe(3);
    expect(images.map((image) => image.src)).toEqual(covers.slice(0, 4));
    expect(images[0].fetchPriority).toBe('high');

    await vi.advanceTimersByTimeAsync(2000);
    expect(preload.secondsRemaining.value).toBe(1);
    images[0].onload();
    await Promise.resolve();
    expect(preload.secondsRemaining.value).toBe(4);
    expect(images[4].src).toBe(covers[4]);

    preload.skip();
    expect(preload.isWaitingForCovers.value).toBe(false);
    for (let index = 1; index < covers.length; index++) {
      expect(images[index].src).toBe(covers[index]);
      images[index].onload();
      await Promise.resolve();
    }
    await allDone;
    expect(preload.remaining.value).toBe(0);
  });

  it('automatically opens the app after the wait limit while slow requests continue', async () => {
    const covers = Array.from(
      { length: 15 },
      (_, index) => `cover-${index}.webp`
    );
    const allDone = preload.start(covers);
    await vi.advanceTimersByTimeAsync(11999);
    expect(preload.isWaitingForCovers.value).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    expect(preload.isWaitingForCovers.value).toBe(false);
    expect(preload.remaining.value).toBeGreaterThan(0);
    await vi.runAllTimersAsync();
    await allDone;
    expect(preload.remaining.value).toBe(0);
  });

  it('retries a managed image once and cancels old work on trip changes', async () => {
    const first = preload.start(['https://i.ibb.co/stop.webp']);
    images[0].onerror();
    await Promise.resolve();
    expect(images[1].src).toContain('_gb_image=retry-');
    const next = preload.start(['next.webp']);
    expect(images[1].src).toBe('');
    await first;
    expect(preload.remaining.value).toBe(1);
    images[2].onload();
    await next;
    expect(preload.isWaitingForCovers.value).toBe(false);
  });

  it('opens immediately with no covers or no network', () => {
    preload.start([]);
    expect(preload.isWaitingForCovers.value).toBe(false);
    vi.stubGlobal('navigator', { onLine: false });
    preload.start(['cover.webp']);
    expect(preload.isWaitingForCovers.value).toBe(false);
    expect(images).toHaveLength(0);
  });
});
