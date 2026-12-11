import { onScopeDispose, ref } from 'vue';
import { useItineraryImages } from '@/composables/useItineraryImages';

const PARALLEL_DOWNLOADS = 4;
const COVER_TIMEOUT_MS = 5000;
const MAX_FOREGROUND_WAIT_MS = 12000;

function requestCover(url, priority, signal) {
  return new Promise((resolve) => {
    const image = new Image();
    const timeout = setTimeout(cancel, COVER_TIMEOUT_MS);
    image.fetchPriority = priority;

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
  const remaining = ref(0);
  const secondsRemaining = ref(0);
  let download;
  let countdown;
  let waitLimit;

  function skip() {
    clearInterval(countdown);
    clearTimeout(waitLimit);
    isWaitingForCovers.value = false;
  }

  function stop() {
    skip();
    download?.abort();
    remaining.value = 0;
    secondsRemaining.value = 0;
  }

  function start(sources) {
    stop();
    if (!sources.length || navigator.onLine === false) return;

    download = new AbortController();
    const { signal } = download;
    let nextIndex = 0;
    let completed = 0;
    let downloadTime = 0;
    let estimatedEnd;
    remaining.value = sources.length;
    isWaitingForCovers.value = true;

    function updateCountdown() {
      secondsRemaining.value = Math.max(
        0,
        Math.ceil((estimatedEnd - Date.now()) / 1000)
      );
    }

    function updateEstimate() {
      const average = completed
        ? Math.max(250, downloadTime / completed)
        : 1000;
      estimatedEnd =
        Date.now() + Math.ceil(remaining.value / PARALLEL_DOWNLOADS) * average;
      updateCountdown();
    }

    updateEstimate();
    countdown = setInterval(updateCountdown, 250);
    waitLimit = setTimeout(skip, MAX_FOREGROUND_WAIT_MS);

    async function downloadCovers() {
      while (!signal.aborted && nextIndex < sources.length) {
        const index = nextIndex++;
        const source = sources[index];
        const placeFirst = index === 0 && isWaitingForCovers.value;
        const startedAt = Date.now();
        const result = await requestCover(
          imageUrl(source),
          placeFirst ? 'high' : 'low',
          signal
        );
        if (signal.aborted) return;
        if (result === 'failed' && retryImage(source)) {
          await requestCover(imageUrl(source), 'low', signal);
        }
        if (signal.aborted) return;

        completed++;
        downloadTime += Date.now() - startedAt;
        remaining.value--;
        if (isWaitingForCovers.value) updateEstimate();
      }
    }

    const workers = Array.from(
      { length: Math.min(PARALLEL_DOWNLOADS, sources.length) },
      downloadCovers
    );
    return Promise.all(workers).finally(() => {
      if (!signal.aborted) skip();
    });
  }

  onScopeDispose(stop);

  return { isWaitingForCovers, remaining, secondsRemaining, start, skip, stop };
}
