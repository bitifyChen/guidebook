import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { strToU8, zipSync } from 'fflate';
import {
  applyItineraryAIFill,
  getItineraryAIFillSnapshot,
} from '@/api/itinerary';
import { uploadImage } from '@/api/storage';
import AdminItineraryAIFill from '@/components/admin/itinerary/AdminItineraryAIFill.vue';
import {
  buildAIFillPreview,
  ItineraryAIFillConflictError,
} from '@/utils/itineraryAIFill';
import { uploadItineraryAIFillImages } from '@/utils/itineraryAIFillImages';

vi.mock('@/api/itinerary', () => ({
  getItineraryAIFillSnapshot: vi.fn(),
  applyItineraryAIFill: vi.fn(),
}));
vi.mock('@/api/storage', () => ({ uploadImage: vi.fn() }));

afterEach(() => vi.unstubAllGlobals());

describe('admin itinerary AI fill', () => {
  it('preserves existing images and items while linking new child activities', () => {
    const items = [
      {
        id: 'existing',
        day: 1,
        location: '既有行程',
        cover: 'https://img.test/old.jpg',
      },
      { id: 'untouched', day: 1, location: '保留行程' },
    ];
    const preview = buildAIFillPreview(
      [
        { id: 'existing', detail: '集合於入口 <北側>' },
        {
          id: 'new:area',
          day: 2,
          location: '景區',
          fixedStartTime: '07:30',
          duration: 45,
        },
        { day: 2, location: '子景點', parentId: 'new:area' },
      ],
      { items, dayConfigs: [{ day: 1 }, { day: 2, start: '09:00' }] }
    );

    expect(preview.changes[0].fields).toEqual({
      detail: '集合於入口 &lt;北側&gt;',
    });
    expect(preview.changes.map(({ id }) => id)).not.toContain('untouched');
    expect(preview.changes[2].fields.parentId).toBe(preview.changes[1].id);
    expect(preview.changes[1].item.startTime).toBe('07:30');
    expect(preview.dayStarts).toEqual([{ day: 2, start: '07:30' }]);
    expect(() =>
      buildAIFillPreview([{ day: 3, location: '超出範圍' }], {
        items,
        dayConfigs: [{ day: 1 }],
      })
    ).toThrow('不在這趟旅程的日期中');
  });

  it('previews an AI reply and waits for confirmation and the referenced file before uploading', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => '---\nname: guidebook-itinerary\n---',
      })
    );
    getItineraryAIFillSnapshot.mockResolvedValue({
      tripId: 'trip',
      version: 0,
      items: [],
      dayConfigs: [{ day: 1 }],
    });
    uploadImage.mockResolvedValue('https://img.test/uploaded.png');
    applyItineraryAIFill.mockResolvedValue(undefined);
    const wrapper = mount(AdminItineraryAIFill, {
      props: { trip: { id: 'trip' }, copyText: vi.fn() },
    });
    const buttons = () => wrapper.findAll('button').slice(-2);
    await wrapper
      .get('textarea')
      .setValue(
        [
          '```json',
          '[{"day":1,"location":"札幌","cover":"file:cover.png","images":["file:cover.png"]}]',
          '```',
        ].join('\n')
      );
    await buttons()[0].trigger('click');
    await flushPromises();

    expect(wrapper.text()).toContain('待選取 cover.png');
    expect(buttons()[1].element.disabled).toBe(true);
    expect(uploadImage).not.toHaveBeenCalled();
    const file = new File(['image'], 'cover.png', { type: 'image/png' });
    const input = wrapper.get('input[multiple]');
    Object.defineProperty(input.element, 'files', { value: [file] });
    await input.trigger('change');
    await buttons()[1].trigger('click');
    await flushPromises();

    expect(uploadImage).toHaveBeenCalledTimes(1);
    expect(uploadImage).toHaveBeenCalledWith(file);
    expect(
      applyItineraryAIFill.mock.calls[0][0].changes[0].fields
    ).toMatchObject({
      cover: 'https://img.test/uploaded.png',
      images: ['https://img.test/uploaded.png'],
    });
    expect(wrapper.emitted('applied')).toEqual([[{ created: 1, updated: 0 }]]);
    wrapper.unmount();
  });

  it('previews a versioned package and uploads only the images for included days', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => '---\nname: guidebook-itinerary\n---',
      })
    );
    getItineraryAIFillSnapshot.mockResolvedValue({
      tripId: 'trip',
      items: [],
      dayConfigs: [
        { day: 1, date: '2026/12/13' },
        { day: 2, date: '2026/12/14' },
      ],
    });
    uploadImage.mockResolvedValue('https://img.test/packaged.webp');
    applyItineraryAIFill.mockResolvedValue(undefined);

    const webp = Uint8Array.from(
      atob('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA'),
      (character) => character.charCodeAt(0)
    );
    const archive = zipSync({
      'itinerary.json': strToU8(
        JSON.stringify({
          formatVersion: 1,
          tripId: 'trip',
          items: [
            {
              day: 1,
              location: '已核對集合點',
              geo: { lat: 43.0642, lng: 141.3469 },
              cover: 'file:集合點.webp',
            },
            { day: 2, location: '待核對景點', cover: 'file:尚未附圖.png' },
          ],
        })
      ),
      'images/集合點.webp': webp,
    });
    const file = new File([archive], 'guidebook-itinerary.zip');
    const wrapper = mount(AdminItineraryAIFill, {
      props: { trip: { id: 'trip' }, copyText: vi.fn() },
    });
    const input = wrapper.get('input[multiple]');
    Object.defineProperty(input.element, 'files', {
      configurable: true,
      value: [file],
    });
    await input.trigger('change');
    await flushPromises();

    const applyButton = wrapper
      .findAll('button')
      .find((button) => button.text() === '確認套用');
    expect(wrapper.text()).toContain('2026/12/13');
    expect(wrapper.text()).toContain('已配對');
    expect(wrapper.text()).toContain('待補座標');
    expect(applyButton.element.disabled).toBe(true);
    expect(uploadImage).not.toHaveBeenCalled();

    await wrapper.get('[aria-label="匯入 D2"]').setValue(false);
    expect(applyButton.element.disabled).toBe(false);
    await applyButton.trigger('click');
    await flushPromises();

    expect(uploadImage).toHaveBeenCalledTimes(1);
    const [uploadedFile] = uploadImage.mock.calls[0];
    expect(uploadedFile).toMatchObject({
      name: '集合點.webp',
      type: 'image/webp',
    });
    expect(new Uint8Array(await uploadedFile.arrayBuffer())).toEqual(webp);
    const { changes } = applyItineraryAIFill.mock.calls[0][0];
    expect(changes).toHaveLength(1);
    expect(changes[0].fields).toMatchObject({
      day: 1,
      geo: { lat: 43.0642, lng: 141.3469 },
      cover: 'https://img.test/packaged.webp',
    });
    wrapper.unmount();
  });

  it('requires a matching trip and rejects duplicates inside the same import', () => {
    const snapshot = { tripId: 'trip', items: [], dayConfigs: [{ day: 1 }] };
    const item = { day: 1, location: '集合點', fixedStartTime: '09:00' };
    expect(() =>
      buildAIFillPreview({ formatVersion: 2, items: [item] }, snapshot)
    ).toThrow('格式版本不符');
    expect(() =>
      buildAIFillPreview(
        { formatVersion: 1, tripId: 'another', items: [item] },
        snapshot
      )
    ).toThrow('另一趟旅程');
    expect(() =>
      buildAIFillPreview([item, { ...item, order: 2 }], snapshot)
    ).toThrow('在本批出現同名同時段');
  });

  it('uses an explicit Google pin and leaves viewport centers for review', () => {
    const pinnedMap =
      'https://www.google.com/maps/search/?api=1&query=43.0642%2C141.3469&query_place_id=example-id';
    const viewOnlyMap = 'https://www.google.com/maps/@43.0642,141.3469,17z';
    const preview = buildAIFillPreview(
      [
        { day: 1, location: '已核對集合點', map: pinnedMap },
        { day: 1, location: '待核對景點', map: viewOnlyMap },
      ],
      { items: [], dayConfigs: [{ day: 1 }] }
    );

    expect(preview.changes[0].fields.geo).toEqual({
      lat: 43.0642,
      lng: 141.3469,
      placeId: 'example-id',
    });
    expect(preview.changes[1].fields).not.toHaveProperty('geo');
  });

  it('imports public URLs and reuses successful uploads when a failed URL needs a file', async () => {
    const cover = 'https://photos.test/cover.png';
    const gallery = 'https://photos.test/gallery.png';
    const changes = [{ fields: { cover, images: [gallery] } }];
    const files = new Map();
    const uploaded = new Map();
    const uploader = vi
      .fn()
      .mockResolvedValueOnce('https://img.test/cover.png')
      .mockRejectedValueOnce(new Error('Unavailable'))
      .mockResolvedValueOnce('https://img.test/gallery.png');
    const job = { changes, files, uploaded, uploader };

    await expect(uploadItineraryAIFillImages(job)).rejects.toMatchObject({
      imageSource: gallery,
    });
    const file = new File(['image'], 'gallery.png', { type: 'image/png' });
    files.set(gallery, file);
    const result = await uploadItineraryAIFillImages(job);
    expect(uploader.mock.calls).toEqual([[cover], [gallery], [file]]);
    expect(result[0].fields).toEqual({
      cover: 'https://img.test/cover.png',
      images: ['https://img.test/gallery.png'],
    });
  });

  it('preserves the draft and uploaded image while requiring a fresh preview after a conflict', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () => '---\nname: guidebook-itinerary\n---',
      })
    );
    getItineraryAIFillSnapshot.mockResolvedValue({
      tripId: 'trip',
      items: [],
      dayConfigs: [{ day: 1 }],
    });
    uploadImage.mockResolvedValue('https://img.test/uploaded.png');
    applyItineraryAIFill
      .mockRejectedValueOnce(new ItineraryAIFillConflictError())
      .mockResolvedValueOnce(undefined);
    const wrapper = mount(AdminItineraryAIFill, {
      props: { trip: { id: 'trip' }, copyText: vi.fn() },
    });
    const buttons = () => wrapper.findAll('button').slice(-2);
    const draft = JSON.stringify([
      { day: 1, location: '青池', cover: 'https://photos.test/pond.png' },
    ]);
    await wrapper.get('textarea').setValue(draft);
    await buttons()[0].trigger('click');
    await flushPromises();
    await buttons()[1].trigger('click');
    await flushPromises();

    expect(wrapper.get('footer [role="alert"]').text()).toContain(
      '重新產生預覽'
    );
    expect(wrapper.get('textarea').element.value).toBe(draft);
    expect(buttons()[1].element.disabled).toBe(true);
    expect(wrapper.emitted('applied')).toBeUndefined();
    await buttons()[0].trigger('click');
    await flushPromises();
    await buttons()[1].trigger('click');
    await flushPromises();

    expect(uploadImage).toHaveBeenCalledTimes(1);
    expect(getItineraryAIFillSnapshot).toHaveBeenCalledTimes(2);
    expect(wrapper.emitted('applied')).toEqual([[{ created: 1, updated: 0 }]]);
    wrapper.unmount();
  });
});
