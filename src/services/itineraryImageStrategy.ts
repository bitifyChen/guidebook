import { CacheFirst } from 'workbox-strategies';
import type { StrategyHandler } from 'workbox-strategies';
import { getItineraryImageCacheKey } from '../utils/itineraryImageCache.js';

type ImageDownload = {
  response: Promise<Response>;
  saved: Promise<unknown>;
};

function downloadKey(request: Request, url = request.url) {
  return [
    url,
    request.mode,
    request.credentials,
    request.headers.get('accept'),
  ].join('\n');
}

export class ItineraryImageStrategy extends CacheFirst {
  private downloads = new Map<string, ImageDownload>();

  async _handle(request: Request, handler: StrategyHandler) {
    const cached = await handler.cacheMatch(request).catch(() => undefined);
    if (cached) return cached;

    const key = getItineraryImageCacheKey(request.url);
    if (key === request.url) {
      const previous = await this.findPreviousRetry(request, handler).catch(
        () => undefined
      );
      if (previous) {
        handler.waitUntil(
          handler.cachePut(request, previous.clone()).catch(() => {})
        );
        return previous;
      }
    }

    const inFlightKey = downloadKey(request);
    let download = this.downloads.get(inFlightKey);
    if (!download) {
      const response = handler.fetch(request);
      const original = this.downloads.get(downloadKey(request, key));
      const saved = response
        .then(
          async (image) => {
            const writes = [handler.cachePut(request, image.clone())];
            if (key !== request.url) {
              // Store a recovered image under its normal URL after older writes.
              writes.push(
                Promise.resolve(original?.saved).then(() =>
                  handler.cachePut(new Request(key, request), image.clone())
                )
              );
            }
            await Promise.allSettled(writes);
          },
          () => {}
        )
        .finally(() => this.downloads.delete(inFlightKey));
      download = { response, saved };
      this.downloads.set(inFlightKey, download);
    }

    handler.waitUntil(download.saved);
    return (await download.response).clone();
  }

  private async findPreviousRetry(request: Request, handler: StrategyHandler) {
    const cache = await caches.open(this.cacheName);
    const candidates = await cache.keys(request, { ignoreSearch: true });
    const retry = candidates
      .reverse()
      .find(
        (candidate) =>
          candidate.url !== request.url &&
          getItineraryImageCacheKey(candidate.url) === request.url
      );
    return retry && handler.cacheMatch(retry);
  }
}
