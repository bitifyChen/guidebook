import { unzipSync } from 'fflate';
import { MAX_IMAGE_BYTES } from './itineraryAIFillImages.js';

const MAX_PACKAGE_BYTES = 50 * 1024 * 1024;
export const MAX_JSON_BYTES = 2 * 1024 * 1024;
const MAX_FILES = 300;
const imageTypes = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  bmp: 'image/bmp',
};

export const readItineraryImportPackage = async (file) => {
  if (!file.size || file.size > MAX_PACKAGE_BYTES) {
    throw new Error('請使用 50 MB 以下的 ZIP 匯入包。');
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const imageNames = new Set();
  const selectedPaths = new Set();
  let totalBytes = 0;
  let entries;

  try {
    entries = unzipSync(bytes, {
      filter({ name, size, originalSize, compression }) {
        if (name.endsWith('/') || name.startsWith('__MACOSX/')) return false;
        const image = name.match(
          /^images\/([^/\\:\u0000-\u001f]+)\.([a-zA-Z]+)$/
        );
        const extension = image?.[2].toLowerCase();
        const imageType = Object.hasOwn(imageTypes, extension);
        if (name !== 'itinerary.json' && !imageType) return false;

        const imageName = imageType
          ? name.slice('images/'.length).toLowerCase()
          : '';
        if (
          selectedPaths.has(name) ||
          (imageName && imageNames.has(imageName))
        ) {
          throw new Error(`匯入包中有重複檔名「${name}」。`);
        }
        if (
          !originalSize ||
          originalSize > (imageType ? MAX_IMAGE_BYTES : MAX_JSON_BYTES) ||
          (compression === 0 && size !== originalSize)
        ) {
          throw new Error(`「${name}」是空檔或超過可匯入大小。`);
        }
        totalBytes += originalSize;
        if (totalBytes > MAX_PACKAGE_BYTES || selectedPaths.size >= MAX_FILES) {
          throw new Error('匯入包解壓後須在 50 MB、300 個檔案以內。');
        }
        selectedPaths.add(name);
        if (imageName) imageNames.add(imageName);
        return true;
      },
    });
  } catch (error) {
    if (typeof error.code === 'number') {
      throw new Error('無法讀取 ZIP，請重新匯出未加密的匯入包。', {
        cause: error,
      });
    }
    throw error;
  }

  if (!entries['itinerary.json']) {
    throw new Error('找不到 itinerary.json。請將它放在 ZIP 最上層。');
  }
  const images = Object.entries(entries)
    .filter(([path]) => path.startsWith('images/'))
    .map(([path, content]) => {
      const name = path.slice('images/'.length);
      return new File([content], name, {
        type: imageTypes[name.split('.').at(-1).toLowerCase()],
      });
    });
  let json;
  try {
    json = new TextDecoder('utf-8', { fatal: true }).decode(
      entries['itinerary.json']
    );
  } catch (error) {
    throw new Error('itinerary.json 須以 UTF-8 編碼。', { cause: error });
  }
  return { json, images };
};
