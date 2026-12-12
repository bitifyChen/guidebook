export const IMGBB_IMAGE_CACHE = 'imgbb-images-v3';
export const LEGACY_IMGBB_IMAGE_CACHE = 'imgbb-images-v2';
export const EXTERNAL_IMAGE_CACHE = 'external-images';
export const IMAGE_REFRESH_KEY = 'guidebook_image_refresh';
const REFRESH_PARAMETER = '_gb_image';
const RETRY_PARAMETER = '_gb_retry';

export function getItineraryImageCacheKey(source) {
  const url = new URL(source);
  // Recover photos downloaded under the retry URLs used by older versions.
  const oldRetry = url.searchParams
    .get(REFRESH_PARAMETER)
    ?.startsWith('retry-');
  if (url.searchParams.has(RETRY_PARAMETER) || oldRetry) {
    url.search = url.search
      .slice(1)
      .split('&')
      .filter(
        (part) =>
          !part.startsWith(`${RETRY_PARAMETER}=`) &&
          !(oldRetry && part.startsWith(`${REFRESH_PARAMETER}=`))
      )
      .join('&');
  }
  return url.href;
}

export function getItineraryImageCacheName(source) {
  try {
    const { origin } = new URL(source);
    if (origin === 'https://i.ibb.co') return IMGBB_IMAGE_CACHE;
    if (origin === 'https://firebasestorage.googleapis.com')
      return EXTERNAL_IMAGE_CACHE;
  } catch {
    // Other images use the browser's own cache and load when displayed.
  }
  return null;
}

export function getItineraryImageUrl(source, refreshToken, retryToken) {
  if ((!refreshToken && !retryToken) || !getItineraryImageCacheName(source))
    return source;
  const url = new URL(source);
  if (url.searchParams.has('X-Goog-Signature')) return source;
  const parameters = url.search
    .slice(1)
    .split('&')
    .filter(
      (part) =>
        part &&
        !(refreshToken && part.startsWith(`${REFRESH_PARAMETER}=`)) &&
        !part.startsWith(`${RETRY_PARAMETER}=`)
    );
  if (refreshToken)
    parameters.push(`${REFRESH_PARAMETER}=${encodeURIComponent(refreshToken)}`);
  if (retryToken)
    parameters.push(`${RETRY_PARAMETER}=${encodeURIComponent(retryToken)}`);
  url.search = parameters.join('&');
  return url.href;
}

export function getItineraryImageCrossOrigin(source) {
  return getItineraryImageCacheName(source) === IMGBB_IMAGE_CACHE
    ? 'anonymous'
    : undefined;
}

export function verifyImgBbImageResponse(response) {
  if (
    response.status !== 200 ||
    !response.headers.get('content-type')?.startsWith('image/')
  ) {
    throw new Error(`ImgBB image request failed (${response.status})`);
  }
  return response;
}

export async function getCachedItineraryImageUrls(
  cacheStorage = globalThis.caches
) {
  const names = await cacheStorage.keys();
  const imageCaches = names.filter(
    (name) => name === IMGBB_IMAGE_CACHE || name === EXTERNAL_IMAGE_CACHE
  );
  const requests = await Promise.all(
    imageCaches.map(async (name) => {
      const cache = await cacheStorage.open(name);
      return cache.keys();
    })
  );
  return new Set(
    requests.flat().map((request) => getItineraryImageCacheKey(request.url))
  );
}

export async function clearItineraryImageCache(
  cacheStorage = globalThis.caches,
  storage = globalThis.localStorage
) {
  if (cacheStorage) {
    await Promise.all([
      cacheStorage.delete(IMGBB_IMAGE_CACHE),
      cacheStorage.delete(LEGACY_IMGBB_IMAGE_CACHE),
      cacheStorage.delete(EXTERNAL_IMAGE_CACHE),
    ]);
  }
  storage.setItem(IMAGE_REFRESH_KEY, String(Date.now()));
}
