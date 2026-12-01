import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { archiveTrip } from '@/api/trips';
import AdminTripFormDrawer from '@/components/admin/trip/AdminTripFormDrawer.vue';

const transaction = vi.hoisted(() => ({ get: vi.fn(), update: vi.fn() }));
vi.mock('@/firebase/index.js', () => ({ default: {} }));
vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(),
  doc: (db, ...path) => path.join('/'),
  runTransaction: (db, update) => update(transaction),
  serverTimestamp: () => 'server-time',
}));

describe('trip removal', () => {
  it('makes the removal action available only for a removable trip', async () => {
    const wrapper = mount(AdminTripFormDrawer, {
      props: { open: true, isEditing: true, form: {}, selectedCountry: {} },
      global: {
        stubs: { AdminDrawer: { template: '<section><slot /></section>' } },
      },
    });
    const getRemoveButton = () =>
      wrapper.findAll('button').find((button) => button.text() === '移除旅程');

    expect(getRemoveButton()).toBeUndefined();
    await wrapper.setProps({ canRemove: true });
    await getRemoveButton().trigger('click');
    expect(wrapper.emitted('remove')).toHaveLength(1);
    await wrapper.setProps({ isRemoving: true });
    expect(wrapper.get('button').element.disabled).toBe(true);
    wrapper.unmount();
  });

  it('clears the active selection only when it points at the archived trip', async () => {
    transaction.get.mockResolvedValue({
      data: () => ({ activeTripId: 'current' }),
    });

    await archiveTrip('other');
    expect(transaction.update.mock.calls).toEqual([
      [
        'trips/other',
        {
          status: 'archived',
          archivedAt: 'server-time',
          updatedAt: 'server-time',
        },
      ],
    ]);

    transaction.update.mockClear();
    await archiveTrip('current');
    expect(transaction.update.mock.calls).toEqual([
      [
        'trips/current',
        {
          status: 'archived',
          archivedAt: 'server-time',
          updatedAt: 'server-time',
        },
      ],
      ['settings/app', { activeTripId: '', updatedAt: 'server-time' }],
    ]);
  });
});
