import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { uploadImage } from '@/api/storage';
import { uploadItineraryImage } from '@/utils/itineraryImageUpload';

const encode = vi.hoisted(() => vi.fn());
vi.mock('@/api/storage', () => ({ uploadImage: vi.fn() }));
vi.mock('@/utils/encodeWebp', () => ({ default: encode }));

let bitmap;
let canvas;
let context;

beforeEach(() => {
  bitmap = { width: 4000, height: 3000, close: vi.fn() };
  context = { drawImage: vi.fn(), getImageData: vi.fn() };
  canvas = {
    getContext: () => context,
    toBlob: vi.fn((callback) =>
      callback(new Blob(['WEBP'], { type: 'image/webp' }))
    ),
  };
  vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(bitmap));
  vi.spyOn(document, 'createElement').mockReturnValue(canvas);
  uploadImage.mockResolvedValue('https://i.ibb.co/image.webp');
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const photo = () =>
  new File(['source photo bytes'], '景點.jpg', { type: 'image/jpeg' });

it('sizes a JPEG with its EXIF orientation and uploads the smaller WebP', async () => {
  const source = photo();
  await expect(uploadItineraryImage(source)).resolves.toBe(
    'https://i.ibb.co/image.webp'
  );
  expect(createImageBitmap).toHaveBeenCalledWith(source, {
    imageOrientation: 'from-image',
  });
  expect(context.drawImage).toHaveBeenCalledWith(bitmap, 0, 0, 1600, 1200);
  expect(canvas.toBlob.mock.calls[0].slice(1)).toEqual(['image/webp', 0.8]);
  expect(uploadImage.mock.calls[0][0]).toMatchObject({
    name: '景點.webp',
    type: 'image/webp',
    size: 4,
  });
  expect(bitmap.close).toHaveBeenCalled();
});

it('uses the browser-side encoder when canvas returns PNG instead of WebP', async () => {
  canvas.toBlob.mockImplementation((callback) =>
    callback(new Blob(['PNG'], { type: 'image/png' }))
  );
  const pixels = { data: new Uint8ClampedArray(), width: 1440, height: 1080 };
  context.getImageData.mockReturnValue(pixels);
  encode.mockResolvedValue(new Uint8Array([1, 2, 3]).buffer);

  await uploadItineraryImage(photo(), { maxEdge: 1440 });

  expect(context.getImageData).toHaveBeenCalledWith(0, 0, 1440, 1080);
  expect(encode).toHaveBeenCalledWith(pixels, { quality: 80 });
  expect(uploadImage.mock.calls[0][0]).toMatchObject({
    name: '景點.webp',
    type: 'image/webp',
    size: 3,
  });
});

it('retains originals when conversion fails or yields a bigger file', async () => {
  const original = photo();
  canvas.toBlob.mockImplementationOnce((callback) =>
    callback(new Blob([new Uint8Array(100)], { type: 'image/webp' }))
  );
  createImageBitmap.mockRejectedValueOnce(new Error('Invalid image'));

  await uploadItineraryImage(original);
  await uploadItineraryImage(original);

  expect(uploadImage.mock.calls).toEqual([[original], [original]]);
});

it('keeps existing WebP, GIF, APNG and public URL inputs untouched', async () => {
  const apngChunks = new Uint8Array([
    137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 8, 97, 99, 84, 76,
  ]);
  const sources = [
    new File(['webp'], 'original.webp', { type: 'image/webp' }),
    new File(['gif'], 'animated.gif', { type: 'image/gif' }),
    new File([apngChunks], 'animated.png', { type: 'image/png' }),
    'https://example.test/photo.jpg',
  ];
  for (const source of sources) await uploadItineraryImage(source);

  expect(createImageBitmap).not.toHaveBeenCalled();
  expect(uploadImage.mock.calls).toEqual(sources.map((source) => [source]));
});

it('still submits the original when the browser can use neither WebP encoder', async () => {
  const original = photo();
  canvas.toBlob.mockImplementation((callback) =>
    callback(new Blob(['PNG'], { type: 'image/png' }))
  );
  encode.mockRejectedValueOnce(new Error('WebAssembly is unavailable'));
  await uploadItineraryImage(original);

  vi.stubGlobal('createImageBitmap', undefined);
  await uploadItineraryImage(original);
  expect(uploadImage.mock.calls).toEqual([[original], [original]]);
});
