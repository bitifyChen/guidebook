import { uploadImage } from '@/api/storage';

const WEBP_TYPE = 'image/webp';
const WEBP_QUALITY = 0.8;
const CONVERTIBLE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/bmp',
  'image/x-ms-bmp',
]);

async function isStaticPng(file) {
  // APNG declares its animation before the first image-data chunk.
  const header = new DataView(await file.slice(0, 128 * 1024).arrayBuffer());
  for (let offset = 8; offset + 8 <= header.byteLength; ) {
    const type = header.getUint32(offset + 4);
    if (type === 0x6163544c) return false; // acTL
    if (type === 0x49444154) return true; // IDAT
    offset += header.getUint32(offset) + 12;
  }
  // If the header is incomplete, keep the file to avoid flattening animation.
  return false;
}

async function encodeWebp(canvas, context) {
  const native = await new Promise((resolve) => {
    canvas.toBlob(resolve, WEBP_TYPE, WEBP_QUALITY);
  });
  if (native?.type === WEBP_TYPE && native.size) return native;

  const { default: encode } = await import('./encodeWebp');
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  const buffer = await encode(pixels, { quality: WEBP_QUALITY * 100 });
  return new Blob([buffer], { type: WEBP_TYPE });
}

async function optimizeImage(file, maxEdge) {
  const type = file.type.toLowerCase();
  if (!CONVERTIBLE_TYPES.has(type)) return file;

  let bitmap;
  let canvas;
  try {
    if (type === 'image/png' && !(await isStaticPng(file))) return file;

    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) return file;

    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const webp = await encodeWebp(canvas, context);
    if (!webp.size || webp.size >= file.size) return file;

    const name = file.name.replace(/\.[^.]+$/, '') || 'image';
    return new File([webp], `${name}.webp`, { type: WEBP_TYPE });
  } catch {
    return file;
  } finally {
    bitmap?.close();
    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}

export async function uploadItineraryImage(source, { maxEdge = 1600 } = {}) {
  const image =
    typeof source === 'string' ? source : await optimizeImage(source, maxEdge);
  return uploadImage(image);
}
