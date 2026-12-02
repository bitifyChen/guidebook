import { getAIFillImageSources, isHttpsUrl } from './itineraryAIFill.js';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const supportedTypes = /^image\/(jpeg|png|webp|gif|bmp)$/i;

export const uploadItineraryAIFillImages = async ({
  changes,
  files,
  uploaded,
  uploader,
  onProgress,
}) => {
  const sources = getAIFillImageSources(changes);
  for (const source of sources) {
    if (
      !uploaded.has(source) &&
      source.startsWith('file:') &&
      !files.has(source)
    ) {
      throw new Error(`請選取圖片「${source.slice(5)}」。`);
    }
  }
  let completed = 0;
  for (const source of sources) {
    if (!uploaded.has(source)) {
      const file = files.get(source);
      if (
        file &&
        (!supportedTypes.test(file.type) ||
          !file.size ||
          file.size > MAX_IMAGE_BYTES)
      ) {
        throw Object.assign(
          new Error('請使用 10 MB 以下的 JPG、PNG、WebP、GIF 或 BMP。'),
          { imageSource: source }
        );
      }
      try {
        // ImgBB accepts a file or a public URL in the same upload field.
        const url = await uploader(file || source);
        if (!isHttpsUrl(url)) throw new Error('Invalid uploaded image URL');
        uploaded.set(source, url);
      } catch (cause) {
        throw Object.assign(
          new Error(
            file
              ? `「${file.name}」上傳失敗，請確認網路後重試。`
              : '圖片連結匯入失敗。請選擇原始圖片檔案後重試。',
            { cause }
          ),
          { imageSource: source }
        );
      }
    }
    onProgress?.(++completed, sources.length);
  }
  return changes.map((change) => {
    const { current, fields } = change;
    const result = { ...fields };
    if (fields.cover && fields.cover !== current?.cover)
      result.cover = uploaded.get(fields.cover);
    if (fields.images)
      result.images = fields.images.map((source) =>
        current?.images?.includes(source) ? source : uploaded.get(source)
      );
    return { ...change, fields: result };
  });
};
