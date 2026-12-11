import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ItineraryCard from '@/components/ItineraryCard.vue';

const mountCard = (item, props = {}) =>
  mount(ItineraryCard, {
    props: { item, ...props },
    global: {
      stubs: {
        ElDrawer: true,
        ElImage: {
          name: 'ElImage',
          props: { src: String, lazy: Boolean },
          emits: ['error'],
          template: '<img :src="src" @error="$emit(\'error\')" />',
        },
      },
    },
  });

describe('traveler itinerary card', () => {
  it('eagerly loads a priority cover and retries an ImgBB failure', async () => {
    const cover = 'https://i.ibb.co/trip/cover.webp';
    const item = { location: '小樽運河', cover };
    const priority = mountCard(item, { eagerCover: true });
    const deferred = mountCard(item);
    const image = priority.getComponent({ name: 'ElImage' });

    expect(image.props('lazy')).toBe(false);
    expect(deferred.getComponent({ name: 'ElImage' }).props('lazy')).toBe(true);
    await image.get('img').trigger('error');
    const retriedImage = priority.getComponent({ name: 'ElImage' });
    expect(retriedImage.props('src')).toContain('_gb_image=retry-');
    priority.unmount();
    deferred.unmount();
  });

  it('keeps the time header on the main stop and shows the drive after its child', () => {
    const parent = mountCard({
      id: 'otaru',
      location: '小樽堺町通',
      startTime: '11:30',
      endTime: '14:30',
      nextDrive: { time: 15, km: '2.4' },
    });
    const child = mountCard(
      {
        location: '北一硝子三號館',
        parentId: 'otaru',
        startTime: '11:30',
        endTime: '14:30',
        isGroupLast: true,
        nextDrive: { time: 15, km: '2.4' },
      },
      { isNext: true }
    );

    expect(parent.get('.itinerary-card').text()).toContain('11:30');
    expect(parent.text()).not.toContain('預計車程');
    expect(child.get('.itinerary-card').text()).toContain('下一個行程');
    expect(child.get('.itinerary-card').text()).not.toMatch(/11:30|14:30/);
    expect(child.text()).toMatch(/預計車程\s*15\s*分鐘\s*2\.4\s*公里/);

    parent.unmount();
    child.unmount();
  });

  it('shows minutes on a drive with no recorded distance', () => {
    const wrapper = mountCard({
      location: '小樽運河',
      isGroupLast: true,
      nextDrive: { time: '18', km: '' },
    });
    expect(wrapper.text()).toMatch(/預計車程\s*18\s*分鐘/);
    expect(wrapper.text()).not.toContain('公里');
    wrapper.unmount();
  });
});
