import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
  update: vi.fn(),
  resolveTripId: vi.fn(),
}));
vi.mock('@/firebase/index.js', () => ({ default: {} }));
vi.mock('@/api/trips', () => ({
  resolveTripId: mocks.resolveTripId,
  getTripDocRef: (...path) => path.join('/'),
  getTripMetadataRef: (tripId, id) => `${tripId}/metadata/${id}`,
  getTripDayConfigRef: (tripId) => `${tripId}/day-config`,
}));
vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(),
  doc: (db, ...path) => path.join('/'),
  runTransaction: (db, operation) => operation(mocks),
  serverTimestamp: () => 'server-time',
}));

import { applyItineraryAIFill } from '@/api/itinerary';

describe('AI itinerary apply transaction', () => {
  it('rejects stale previews and writes only the explicit changes to the selected trip', async () => {
    const current = {
      id: 'existing',
      day: 1,
      location: '早餐',
      cover: 'https://img.test/old.png',
    };
    const dayConfigs = [{ day: 1, start: '09:00' }];
    const snapshot = { tripId: 'trip', version: 100, dayConfigs };
    const changes = [
      { id: 'existing', current, fields: { description: '新增簡介' } },
      { id: 'new-id', fields: { day: 1, location: '前往景點' } },
    ];
    let version = 101;
    mocks.resolveTripId.mockResolvedValue('trip');
    mocks.get.mockImplementation(async (path) => {
      const data = {
        'trips/trip': { status: 'draft' },
        'trip/metadata/travel': { lastUpdate: version },
        'trip/day-config': { list: dayConfigs },
        'trip/itinerary/existing': current,
      }[path];
      return { exists: () => Boolean(data), data: () => data };
    });

    await expect(
      applyItineraryAIFill({ snapshot, changes, dayStarts: [] })
    ).rejects.toThrow('重新產生預覽');
    expect(mocks.set).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();

    version = 100;
    await applyItineraryAIFill({ snapshot, changes, dayStarts: [] });
    expect(mocks.update.mock.calls).toEqual([
      [
        'trip/itinerary/existing',
        { description: '新增簡介', tripId: 'trip', updatedAt: 'server-time' },
      ],
    ]);
    expect(mocks.set.mock.calls.map(([path]) => path)).toEqual([
      'trip/itinerary/new-id',
      'trip/metadata/travel',
    ]);
  });
});
