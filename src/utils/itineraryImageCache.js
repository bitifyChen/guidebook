export const IMGBB_IMAGE_CACHE = 'imgbb-images-v2';
export const EXTERNAL_IMAGE_CACHE = 'external-images';
export const IMAGE_REFRESH_KEY = 'guidebook_image_refresh';

export function getItineraryImageUrl(source, refreshToken) {
  if (!source || !refreshToken) return source;

  let url;
  try {
    url = new URL(source);
  } catch {
    return source;
  }
  const managedImage =
    url.origin === 'https://i.ibb.co' ||
    url.origin === 'https://firebasestorage.googleapis.com';
  if (!managedImage || url.searchParams.has('X-Goog-Signature')) return source;

  url.searchParams.set('_gb_image', refreshToken);
  return url.href;
}

export async function clearItineraryImageCache(
  cacheStorage = globalThis.caches,
  storage = globalThis.sessionStorage
) {
  if (cacheStorage) {
    await Promise.all([
      cacheStorage.delete(IMGBB_IMAGE_CACHE),
      cacheStorage.delete(EXTERNAL_IMAGE_CACHE),
    ]);
  }
  storage.setItem(IMAGE_REFRESH_KEY, String(Date.now()));
}
