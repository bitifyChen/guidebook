import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  set: vi.fn(),
  update: vi.fn(),
  read: vi.fn(),
  readEntries: vi.fn(),
  resolveTripId: vi.fn(),
}));
vi.mock('@/firebase/index.js', () => ({ default: {} }));
vi.mock('@/api/trips', () => ({
  resolveTripId: mocks.resolveTripId,
  getTripDocRef: (...path) => path.join('/'),
  getTripCollectionRef: (...path) => path.join('/'),
  getTripMetadataRef: (tripId, id) => `${tripId}/metadata/${id}`,
  getTripDayConfigRef: (tripId) => `${tripId}/day-config`,
}));
vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(),
  doc: (db, ...path) => path.join('/'),
  getDocFromServer: mocks.read,
  getDocsFromServer: mocks.readEntries,
  runTransaction: (db, operation) => operation(mocks),
  serverTimestamp: () => 'server-time',
}));

import {
  applyItineraryAIFill,
  getItineraryAIFillSnapshot,
} from '@/api/itinerary';

const document = (path, data) => ({
  id: path.split('/').at(-1),
  exists: () => Boolean(data),
  data: () => data,
});

describe('AI itinerary apply transaction', () => {
  it('rejects stale previews and writes only the explicit changes to the selected trip', async () => {
    const current = {
      id: 'existing',
      day: 1,
      location: '早餐',
      cover: 'https://img.test/old.png',
    };
    const dayConfigs = [{ day: 1, start: '09:00' }];
    const changes = [
      { id: 'existing', current, fields: { description: '新增簡介' } },
      { id: 'new-id', fields: { day: 1, location: '前往景點' } },
    ];
    let version = 101;
    mocks.resolveTripId.mockResolvedValue('trip');
    mocks.read.mockImplementation(async (path) =>
      document(
        path,
        {
          'trip/metadata/travel': { lastUpdate: 100 },
          'trip/day-config': { list: dayConfigs },
        }[path]
      )
    );
    mocks.readEntries.mockResolvedValue({
      empty: false,
      docs: [document('trip/itinerary/existing', current)],
    });
    mocks.get.mockImplementation(async (path) => {
      const data = {
        'trips/trip': { status: 'draft' },
        'trip/metadata/travel': { lastUpdate: version },
        'trip/day-config': { list: [{ start: '09:00', day: 1 }] },
        'trip/itinerary/existing': Object.fromEntries(
          Object.entries(current).reverse()
        ),
      }[path];
      return document(path, data);
    });
    const snapshot = await getItineraryAIFillSnapshot('trip');

    await expect(
      applyItineraryAIFill({ snapshot, changes, dayStarts: [] })
    ).rejects.toThrow('重新產生預覽');
    expect(mocks.set).not.toHaveBeenCalled();
    expect(mocks.update).not.toHaveBeenCalled();

    version = 100;
    await applyItineraryAIFill({
      snapshot,
      changes,
      dayStarts: [{ day: 1, start: '08:00' }],
    });
    expect(mocks.update.mock.calls).toEqual([
      [
        'trip/itinerary/existing',
        { description: '新增簡介', tripId: 'trip', updatedAt: 'server-time' },
      ],
      [
        'trip/day-config',
        { list: [{ day: 1, start: '08:00' }], updatedAt: 'server-time' },
      ],
    ]);
    expect(mocks.set.mock.calls.map(([path]) => path)).toEqual([
      'trip/itinerary/new-id',
      'trip/metadata/travel',
    ]);
  });
});
