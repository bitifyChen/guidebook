// @vitest-environment node
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { deleteApp } from 'firebase/app';
import {
  connectFirestoreEmulator,
  doc,
  getFirestore,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import app from '@/firebase/index.js';
import {
  applyItineraryAIFill,
  bulkUpdateItinerary,
  getItineraryAIFillSnapshot,
} from '@/api/itinerary';
import { buildAIFillPreview } from '@/utils/itineraryAIFill';

vi.mock('@/firebase/index.js', async () => {
  const { initializeApp } = await import('firebase/app');
  return { default: initializeApp({ projectId: 'demo-guidebook' }) };
});

const port = Number(process.env.GUIDEBOOK_FIRESTORE_EMULATOR_PORT);

describe.skipIf(!port)('AI itinerary with the Firestore emulator', () => {
  const db = getFirestore(app);
  const tripId = randomUUID();
  const trip = doc(db, 'trips', tripId);
  const config = doc(db, 'trips', tripId, 'configs', 'dayConfigs');
  const existing = doc(db, 'trips', tripId, 'itinerary', 'existing');
  const kept = doc(db, 'trips', tripId, 'itinerary', 'kept');

  beforeAll(async () => {
    connectFirestoreEmulator(db, '127.0.0.1', port);
    vi.stubGlobal('localStorage', { getItem: () => tripId });
    await Promise.all([
      setDoc(trip, { status: 'draft' }),
      setDoc(config, {
        list: [
          { day: 1, date: '2026/12/13', title: '第一天', start: '09:00' },
          { day: 2, date: '2026/12/14', title: '第二天', start: '09:00' },
        ],
      }),
      setDoc(existing, {
        day: 1,
        order: 1,
        location: '早餐',
        geo: { lat: 43, lng: 141, placeId: 'original' },
        updatedAt: Timestamp.fromMillis(100),
      }),
      setDoc(kept, { day: 1, order: 2, location: '保留行程' }),
    ]);
  });

  afterAll(async () => {
    vi.unstubAllGlobals();
    await deleteApp(app);
  });

  const payload = [
    { id: 'existing', description: '從原入口進入' },
    { day: 2, location: '旭山動物園', fixedStartTime: '08:00', duration: 60 },
  ];

  it('applies a server preview and atomically updates its day start', async () => {
    const snapshot = await getItineraryAIFillSnapshot(tripId);
    await applyItineraryAIFill({
      snapshot,
      ...buildAIFillPreview(payload, snapshot),
    });
    const saved = await getItineraryAIFillSnapshot(tripId);

    expect(saved.dayConfigs[1].start).toBe('08:00');
    expect(saved.items).toHaveLength(3);
    expect(saved.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'existing',
          description: '從原入口進入',
        }),
        expect.objectContaining({ id: 'kept', location: '保留行程' }),
        expect.objectContaining({
          location: '旭山動物園',
          fixedStartTime: '08:00',
        }),
      ])
    );
  });

  it('detects a changed document and leaves the entire batch unwritten', async () => {
    const snapshot = await getItineraryAIFillSnapshot(tripId);
    const preview = buildAIFillPreview(
      [
        { id: 'existing', description: '草稿' },
        { day: 2, location: '不可部分建立' },
      ],
      snapshot
    );
    await updateDoc(existing, { description: '另一位管理員的更新' });

    await expect(
      applyItineraryAIFill({ snapshot, ...preview })
    ).rejects.toThrow('重新產生預覽');
    const saved = await getItineraryAIFillSnapshot(tripId);
    expect(saved.items.find(({ id }) => id === 'existing').description).toBe(
      '另一位管理員的更新'
    );
    expect(
      saved.items.some(({ location }) => location === '不可部分建立')
    ).toBe(false);
  });

  it('can save and read back the full 75-entry QA batch', async () => {
    const snapshot = await getItineraryAIFillSnapshot(tripId);
    const rows = Array.from({ length: 75 }, (_, index) => ({
      day: 2,
      location: `批次景點 ${index + 1}`,
      duration: 5,
    }));
    const preview = buildAIFillPreview(rows, snapshot);

    await applyItineraryAIFill({ snapshot, ...preview });

    const saved = await getItineraryAIFillSnapshot(tripId);
    const imported = saved.items.filter(({ location }) =>
      location.startsWith('批次景點 ')
    );
    expect(imported.map(({ location }) => location).sort()).toEqual(
      rows.map(({ location }) => location).sort()
    );
    expect(saved.items.find(({ id }) => id === 'kept').location).toBe(
      '保留行程'
    );
  });

  it('leaves the itinerary intact if a backup would remove unreviewed items', async () => {
    const before = await getItineraryAIFillSnapshot(tripId);
    await expect(
      bulkUpdateItinerary([], {
        expectedTripId: tripId,
        expectedRemovedIds: [],
      })
    ).rejects.toThrow('將移除的行程有變動');
    const after = await getItineraryAIFillSnapshot(tripId);
    expect(after.items.map(({ id }) => id)).toEqual(
      before.items.map(({ id }) => id)
    );
  });
});
