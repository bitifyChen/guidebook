import { reactive } from 'vue';
import {
  getItineraryImageUrl,
  IMAGE_REFRESH_KEY,
} from '@/utils/itineraryImageCache';

const getRefreshToken = () => {
  try {
    return globalThis.sessionStorage?.getItem(IMAGE_REFRESH_KEY);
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
