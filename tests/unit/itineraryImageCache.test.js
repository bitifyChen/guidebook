import { afterEach, describe, expect, it, vi } from 'vitest';
import { useItineraryImages } from '@/composables/useItineraryImages';
import {
  clearItineraryImageCache,
  EXTERNAL_IMAGE_CACHE,
  getCachedItineraryImageUrls,
  getItineraryImageCacheKey,
  getItineraryImageUrl,
  IMAGE_REFRESH_KEY,
  IMGBB_IMAGE_CACHE,
  LEGACY_IMGBB_IMAGE_CACHE,
  getItineraryImageCrossOrigin,
  verifyImgBbImageResponse,
} from '@/utils/itineraryImageCache';

const image = 'https://i.ibb.co/sample/spot.jpg';

afterEach(() => {
  localStorage.removeItem(IMAGE_REFRESH_KEY);
  sessionStorage.removeItem(IMAGE_REFRESH_KEY);
  vi.restoreAllMocks();
});

describe('itinerary image refresh', () => {
  it('loads a fresh ImgBB URL on error and retries that URL just once', () => {
    const { imageUrl, retryImage } = useItineraryImages();
    expect(imageUrl(image)).toBe(image);
    expect(retryImage(image)).toBe(true);
    const retried = imageUrl(image);
    expect(new URL(retried).searchParams.has('_gb_retry')).toBe(true);
    expect(getItineraryImageCacheKey(retried)).toBe(image);
    expect(retryImage(image)).toBe(false);
    expect(imageUrl(image)).toBe(retried);
  });

  it('uses the original cache identity for recovered images and preserves the refresh generation', async () => {
    const storageUrl =
      'https://firebasestorage.googleapis.com/sample/photo.jpg?alt=media&token=a%20b';
    const refreshed = getItineraryImageUrl(storageUrl, '1234');
    const retried = getItineraryImageUrl(storageUrl, '1234', '2345');
    expect(getItineraryImageCacheKey(retried)).toBe(refreshed);
    expect(refreshed).toContain('token=a%20b');
    expect(getItineraryImageCacheKey(refreshed)).not.toBe(storageUrl);

    const legacyRetry = `${image}?_gb_image=retry-1000`;
    const caches = {
      keys: async () => [IMGBB_IMAGE_CACHE, EXTERNAL_IMAGE_CACHE],
      open: async (name) => ({
        keys: async () => [
          { url: name === IMGBB_IMAGE_CACHE ? legacyRetry : retried },
        ],
      }),
    };
    expect(await getCachedItineraryImageUrls(caches)).toEqual(
      new Set([image, refreshed])
    );
  });

  it('clears only image caches and uses fresh URLs after reload', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1234);
    const cacheStorage = { delete: vi.fn().mockResolvedValue(true) };
    await clearItineraryImageCache(cacheStorage, localStorage);
    expect(cacheStorage.delete.mock.calls).toEqual([
      [IMGBB_IMAGE_CACHE],
      [LEGACY_IMGBB_IMAGE_CACHE],
      [EXTERNAL_IMAGE_CACHE],
    ]);
    const { imageUrl } = useItineraryImages();
    expect(imageUrl(image)).toBe(`${image}?_gb_image=1234`);
    const storageUrl =
      'https://firebasestorage.googleapis.com/v0/b/example/o/test.jpg?alt=media&token=fake';
    expect(imageUrl(storageUrl)).toBe(`${storageUrl}&_gb_image=1234`);
    sessionStorage.clear();
    expect(useItineraryImages().imageUrl(image)).toBe(
      `${image}?_gb_image=1234`
    );
  });

  it('reuses a refresh from an earlier version across cold launches', () => {
    sessionStorage.setItem(IMAGE_REFRESH_KEY, 'old-refresh');
    expect(useItineraryImages().imageUrl(image)).toBe(
      `${image}?_gb_image=old-refresh`
    );
    sessionStorage.removeItem(IMAGE_REFRESH_KEY);
    expect(useItineraryImages().imageUrl(image)).toBe(
      `${image}?_gb_image=old-refresh`
    );
  });

  it('preserves signed URLs and images outside the managed origins', () => {
    const signed =
      'https://firebasestorage.googleapis.com/photo.jpg?X-Goog-Signature=example';
    expect(getItineraryImageUrl(signed, '1234')).toBe(signed);
    expect(getItineraryImageUrl('https://example.org/photo.jpg', '1234')).toBe(
      'https://example.org/photo.jpg'
    );
  });

  it('reads ImgBB response status and excludes an error delivered as PNG', () => {
    const headers = { 'content-type': 'image/png' };
    const imageResponse = new Response('image bytes', { status: 200, headers });
    const unavailable = new Response('error image bytes', {
      status: 503,
      headers,
    });

    expect(getItineraryImageCrossOrigin(image)).toBe('anonymous');
    expect(
      getItineraryImageCrossOrigin('https://example.org/photo.jpg')
    ).toBeUndefined();
    expect(verifyImgBbImageResponse(imageResponse)).toBe(imageResponse);
    expect(() => verifyImgBbImageResponse(unavailable)).toThrow('503');
  });
});
