import { reactive } from 'vue';
import {
  getItineraryImageUrl,
  getItineraryImageCrossOrigin,
  IMAGE_REFRESH_KEY,
} from '@/utils/itineraryImageCache';

const retries = reactive(new Map());

const getRefreshToken = () => {
  try {
    const saved = globalThis.localStorage?.getItem(IMAGE_REFRESH_KEY);
    if (saved) return saved;
    const previous = globalThis.sessionStorage?.getItem(IMAGE_REFRESH_KEY);
    if (previous) globalThis.localStorage?.setItem(IMAGE_REFRESH_KEY, previous);
    return previous;
  } catch {
    return null;
  }
};

export function useItineraryImages() {
  const refreshToken = getRefreshToken();
  const baseUrl = (source) => getItineraryImageUrl(source, refreshToken);

  const imageUrl = (source) =>
    getItineraryImageUrl(source, retries.get(baseUrl(source)) || refreshToken);

  const retryImage = (source) => {
    const original = baseUrl(source);
    if (!source || retries.has(original)) return false;
    const token = `retry-${Date.now()}`;
    if (getItineraryImageUrl(source, token) === source) return false;
    retries.set(original, token);
    return true;
  };

  return {
    imageUrl,
    retryImage,
    imageCrossOrigin: getItineraryImageCrossOrigin,
  };
}
