import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminItineraryItemForm from '@/components/admin/itinerary/AdminItineraryItemForm.vue';
import { uploadItineraryImage } from '@/utils/itineraryImageUpload';
import {
  deleteItineraryItem,
  patchItineraryItem,
  postItineraryItem,
} from '@/api/itinerary';

vi.mock('@/api/itinerary', () => ({
  deleteItineraryItem: vi.fn(),
  patchItineraryItem: vi.fn(),
  postItineraryItem: vi.fn(),
}));

vi.mock('@/api/storage', () => ({
  uploadImage: vi.fn(),
}));
vi.mock('@/utils/itineraryImageUpload', () => ({
  uploadItineraryImage: vi.fn(),
}));

vi.mock('@/store/travelStore', () => ({
  useTravelStore: () => ({
    selectedDay: 2,
    config: [{ day: 2 }],
    itinerary: [],
    init: vi.fn(),
  }),
}));

const createItem = () => ({
  id: 'draft-item',
  day: 2,
  order: 1,
  type: 'point',
  parentId: '',
  location: '草稿景點',
  category: '景點',
  cover: '',
  map: 'https://www.google.com/maps/place/test/@25,121,17z',
  geo: { lat: 25, lng: 121, placeId: '' },
  duration: 30,
  delay: 0,
  fixedStartTime: '',
  nextDrive: { time: 10, km: 3 },
  description: '',
  detail: '',
  images: [],
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe('Admin itinerary item form draft mode', () => {
  it('prepares pasted covers and selected gallery files through the itinerary uploader', async () => {
    const cover = new File(['cover'], 'cover.png', { type: 'image/png' });
    const gallery = new File(['gallery'], 'gallery.jpg', {
      type: 'image/jpeg',
    });
    const coverUrl = 'https://i.ibb.co/cover.webp';
    const galleryUrl = 'https://i.ibb.co/gallery.webp';
    uploadItineraryImage
      .mockResolvedValueOnce(coverUrl)
      .mockResolvedValueOnce(galleryUrl);
    const wrapper = mount(AdminItineraryItemForm, {
      props: { item: createItem(), mode: 'edit', draft: true, inline: true },
    });
    await flushPromises();

    await wrapper.get('input[placeholder="封面圖片 URL"]').trigger('paste', {
      clipboardData: { files: [cover] },
    });
    const galleryInput = wrapper.get('input[type="file"][multiple]');
    Object.defineProperty(galleryInput.element, 'files', { value: [gallery] });
    await galleryInput.trigger('change');
    await flushPromises();
    await wrapper.get('form').trigger('submit');

    expect(uploadItineraryImage.mock.calls).toEqual([
      [cover],
      [gallery, { maxEdge: 1440 }],
    ]);
    expect(wrapper.emitted('saved')[0][0].item).toMatchObject({
      cover: coverUrl,
      images: [galleryUrl],
    });
    wrapper.unmount();
  });

  it('keeps unfinished inline edits when the calculated drive changes', async () => {
    const item = createItem();
    const wrapper = mount(AdminItineraryItemForm, {
      props: { item, mode: 'edit', draft: true, inline: true },
    });

    await flushPromises();
    await wrapper.get('input[placeholder="地點名稱"]').setValue('更新草稿景點');
    await wrapper.setProps({
      item: { ...item, order: 2, nextDrive: { time: 20, km: 4 } },
    });
    await wrapper.get('form').trigger('submit');

    expect(wrapper.emitted('saved')[0][0].item).toMatchObject({
      id: item.id,
      location: '更新草稿景點',
      order: 2,
      nextDrive: { time: 20, km: 4 },
    });
    expect(patchItineraryItem).not.toHaveBeenCalled();
    wrapper.unmount();
  });

  it('emits normalized data without writing itinerary APIs', async () => {
    const item = createItem();
    const wrapper = mount(AdminItineraryItemForm, {
      props: {
        item,
        mode: 'edit',
        draft: true,
        lockDay: true,
        defaultDay: 2,
        availableItems: [item],
      },
    });

    await flushPromises();
    await wrapper.get('input[placeholder="地點名稱"]').setValue('更新草稿景點');
    await wrapper.get('form').trigger('submit');

    expect(wrapper.emitted('saved')[0][0].item).toMatchObject({
      id: 'draft-item',
      day: 2,
      location: '更新草稿景點',
      geo: { lat: 25, lng: 121 },
    });
    expect(patchItineraryItem).not.toHaveBeenCalled();
    expect(postItineraryItem).not.toHaveBeenCalled();
    expect(deleteItineraryItem).not.toHaveBeenCalled();
  });
});
