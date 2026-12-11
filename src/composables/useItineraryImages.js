import { reactive } from 'vue';
import {
  getItineraryImageUrl,
  IMAGE_REFRESH_KEY,
} from '@/utils/itineraryImageCache';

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
  const retries = reactive(new Map());

  const imageUrl = (source) =>
    getItineraryImageUrl(source, retries.get(source) || refreshToken);

  const retryImage = (source) => {
    if (!source || retries.has(source)) return false;
    const token = `retry-${Date.now()}`;
    if (getItineraryImageUrl(source, token) === source) return false;
    retries.set(source, token);
    return true;
  };

  return { imageUrl, retryImage };
}
