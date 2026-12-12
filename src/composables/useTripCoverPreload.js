import { onScopeDispose, ref } from 'vue';
import { useItineraryImages } from '@/composables/useItineraryImages';
import {
  getCachedItineraryImageUrls,
  getItineraryImageCacheKey,
  getItineraryImageCacheName,
  getItineraryImageCrossOrigin,
} from '@/utils/itineraryImageCache';

const PARALLEL_DOWNLOADS = 4;
const COVER_TIMEOUT_MS = 5000;
const MAX_FOREGROUND_WAIT_MS = 12000;

function requestCover(url, priority, signal) {
  return new Promise((resolve) => {
    const image = new Image();
    const timeout = setTimeout(cancel, COVER_TIMEOUT_MS);
    image.fetchPriority = priority;
    const crossOrigin = getItineraryImageCrossOrigin(url);
    if (crossOrigin) image.crossOrigin = crossOrigin;

    function finish(result) {
      clearTimeout(timeout);
      signal.removeEventListener('abort', cancel);
      image.onload = null;
      image.onerror = null;
      resolve(result);
    }

    function cancel() {
      finish('cancelled');
      image.removeAttribute('src');
    }

    signal.addEventListener('abort', cancel, { once: true });
    image.onload = () => finish('loaded');
    image.onerror = () => finish('failed');
    image.src = url;
  });
}

export function useTripCoverPreload() {
  const { imageUrl, retryImage } = useItineraryImages();
  const isWaitingForCovers = ref(false);
  const readyCount = ref(0);
  const totalCount = ref(0);
  let download;
  let waitLimit;

  function skip() {
    clearTimeout(waitLimit);
    isWaitingForCovers.value = false;
  }

  function stop() {
    skip();
    download?.abort();
    readyCount.value = 0;
    totalCount.value = 0;
  }

  async function start(sources) {
    stop();
    const cacheableSources = sources.filter(getItineraryImageCacheName);
    if (
      !cacheableSources.length ||
      !navigator.onLine ||
      !navigator.serviceWorker?.controller ||
      !globalThis.caches
    )
      return;

    download = new AbortController();
    const { signal } = download;
    let cached;
    try {
      cached = await getCachedItineraryImageUrls();
    } catch {
      // Skip optional preloading when the browser cannot access its cache.
      return;
    }
    if (signal.aborted) return;

    const missing = cacheableSources.filter(
      (source) => !cached.has(getItineraryImageCacheKey(imageUrl(source)))
    );
    totalCount.value = cacheableSources.length;
    readyCount.value = cacheableSources.length - missing.length;
    if (!missing.length) return;

    let nextIndex = 0;
    isWaitingForCovers.value = true;
    waitLimit = setTimeout(skip, MAX_FOREGROUND_WAIT_MS);

    async function downloadCovers() {
      while (!signal.aborted && nextIndex < missing.length) {
        const index = nextIndex++;
        const source = missing[index];
        const placeFirst = index === 0 && isWaitingForCovers.value;
        let result = await requestCover(
          imageUrl(source),
          placeFirst ? 'high' : 'low',
          signal
        );
        if (signal.aborted) return;
        if (result === 'failed' && retryImage(source)) {
          result = await requestCover(imageUrl(source), 'low', signal);
        }
        if (!signal.aborted && result === 'loaded') readyCount.value++;
      }
    }

    const workers = Array.from(
      { length: Math.min(PARALLEL_DOWNLOADS, missing.length) },
      downloadCovers
    );
    Promise.allSettled(workers).then(() => {
      if (!signal.aborted) skip();
    });
  }

  onScopeDispose(stop);

  return { isWaitingForCovers, readyCount, totalCount, start, skip, stop };
}
