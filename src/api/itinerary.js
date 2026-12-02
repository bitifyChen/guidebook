import app from '@/firebase/index.js';
import {
  getFirestore,
  doc,
  collection,
  setDoc,
  getDoc,
  getDocFromServer,
  getDocs,
  getDocsFromServer,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  writeBatch,
  runTransaction,
} from 'firebase/firestore';
import {
  assertCurrentTripWritable,
  getLegacyGlobalDayConfigRef,
  getLegacyTripDayConfigRef,
  getTripCollectionRef,
  getTripDayConfigRef,
  getTripDocRef,
  getTripMetadataRef,
  resolveTripId,
} from '@/api/trips';
import { ItineraryAIFillConflictError } from '@/utils/itineraryAIFill';

const db = getFirestore(app);

// ==========================================
// 0. 更新全域版本號 (供快取控制)
// 將此邏輯私有化或維持導出，但在寫入操作中自動呼叫
export const updateGlobalVersion = async () => {
  try {
    const tripId = await resolveTripId();
    const docRef = tripId
      ? getTripMetadataRef(tripId, 'travel')
      : doc(db, 'metadata', 'travel');
    await setDoc(docRef, { lastUpdate: Date.now() }, { merge: true });
  } catch (e) {
    console.error('Failed to update version:', e);
  }
};

export const getGlobalVersion = async () => {
  try {
    const tripId = await resolveTripId();
    const docRef = tripId
      ? getTripMetadataRef(tripId, 'travel')
      : doc(db, 'metadata', 'travel');
    let snap = await getDoc(docRef);
    if (!snap.exists() && tripId) {
      snap = await getDoc(doc(db, 'metadata', `travel_${tripId}`));
    }
    return {
      ...(snap.exists() ? snap.data() : { lastUpdate: 0 }),
      fromCache: snap.metadata.fromCache,
    };
  } catch (e) {
    return { lastUpdate: 0, unavailable: true };
  }
};

// 1. 行程點管理 (Itinerary)
// ==========================================

/**
 * [READ] 取得所有行程點
 */
export const getItinerary = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const tripId = await resolveTripId();
      if (!tripId) {
        resolve({ status: 200, data: [] });
        return;
      }
      let querySnapshot = await getDocs(
        getTripCollectionRef(tripId, 'itinerary')
      );
      if (querySnapshot.empty) {
        querySnapshot = await getDocs(
          query(collection(db, 'itinerary'), where('tripId', '==', tripId))
        );
      }
      const data = querySnapshot.docs
        .map((doc) => ({
          ...doc.data(),
          id: doc.id,
        }))
        .sort((a, b) => (a.order || 0) - (b.order || 0));
      resolve({ status: 200, data });
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * [CREATE / UPDATE] 新增或覆蓋行程點
 * @param {Object} params - 行程內容
 */
export const postItineraryItem = (params) => {
  return new Promise(async (resolve, reject) => {
    try {
      await assertCurrentTripWritable();
      const tripId = await resolveTripId();
      if (!tripId) throw new Error('請先選擇旅程');
      const itineraryRef = getTripCollectionRef(tripId, 'itinerary');
      const docRef = doc(itineraryRef);
      await setDoc(docRef, {
        ...params,
        ...(tripId ? { tripId } : {}),
        updatedAt: serverTimestamp(),
      });
      // 自動更新全域版本
      await updateGlobalVersion();
      resolve({ status: 200, id: docRef.id });
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * [PATCH] 部分更新行程點 (例如只改 Delay 或 Duration)
 */
export const patchItineraryItem = (id, params) => {
  return new Promise(async (resolve, reject) => {
    try {
      await assertCurrentTripWritable();
      const tripId = await resolveTripId();
      if (!tripId) throw new Error('請先選擇旅程');
      const docRef = getTripDocRef(tripId, 'itinerary', id);
      await updateDoc(docRef, {
        ...params,
        id,
        ...(tripId ? { tripId } : {}),
        updatedAt: serverTimestamp(),
      });
      // 自動更新全域版本
      await updateGlobalVersion();
      resolve({ status: 200 });
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * [DELETE] 刪除行程點
 */
export const deleteItineraryItem = (id) => {
  return new Promise(async (resolve, reject) => {
    try {
      await assertCurrentTripWritable();
      const tripId = await resolveTripId();
      if (!tripId) throw new Error('請先選擇旅程');
      await deleteDoc(getTripDocRef(tripId, 'itinerary', id));
      // 自動更新全域版本
      await updateGlobalVersion();
      resolve({ status: 200 });
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * [BULK SYNC] 大量同步行程點 (匯入功能)
 * 邏輯：ID 匹配則更新，JSON 消失則刪除，新 ID 則新增
 * @param {Array} newItems - 來自 JSON 的新行程陣列
 */
const assertPreviewedRemoval = (items, expectedRemovedIds) => {
  if (!expectedRemovedIds) return;
  const expected = new Set(expectedRemovedIds);
  if (
    items.length !== expected.size ||
    items.some(({ id }) => !expected.has(id))
  ) {
    throw new Error('將移除的行程有變動，請重新核對後再套用。');
  }
};

const assertJsonSyncTrip = async (tripId, expectedTripId) => {
  if (
    expectedTripId &&
    (tripId !== expectedTripId || (await resolveTripId()) !== tripId)
  ) {
    throw new Error('旅程已切換，請重新核對要覆蓋的資料。');
  }
};

export const bulkUpdateItinerary = async (
  newItems,
  { expectedRemovedIds, expectedTripId } = {}
) => {
  try {
    await assertCurrentTripWritable();
    const tripId = await resolveTripId();
    if (!tripId) throw new Error('請先選擇旅程');
    const batch = writeBatch(db);
    const itineraryRef = getTripCollectionRef(tripId, 'itinerary');
    // 1. 取得目前資料庫所有項目
    const { data: currentItems } = await getItinerary();
    await assertJsonSyncTrip(tripId, expectedTripId);
    const currentIds = currentItems.map((item) => item.id);
    const newIds = newItems.filter((item) => item.id).map((item) => item.id);

    // 2. 處理刪除 (存在於 current 但不存在於 new)
    const toDelete = currentItems.filter((item) => !newIds.includes(item.id));
    assertPreviewedRemoval(toDelete, expectedRemovedIds);
    toDelete.forEach((item) => {
      const docRef = getTripDocRef(tripId, 'itinerary', item.id);
      batch.delete(docRef);
    });

    // 3. 處理新增與更新
    newItems.forEach((item) => {
      const { id, ...content } = item;
      if (id && currentIds.includes(id)) {
        // 更新 (排除不需要寫入的計算欄位，例如 startTime, endTime)
        const { startTime, endTime, ...rest } = content;
        const docRef = getTripDocRef(tripId, 'itinerary', id);
        batch.update(docRef, {
          ...rest,
          ...(tripId ? { tripId } : {}),
          updatedAt: serverTimestamp(),
        });
      } else {
        // 新增 (若無 ID 則自動生成)
        const docRef = id ? doc(itineraryRef, id) : doc(itineraryRef);
        batch.set(docRef, {
          ...content,
          ...(tripId ? { tripId } : {}),
          updatedAt: serverTimestamp(),
        });
      }
    });

    // 4. 提交批次操作
    await batch.commit();
    await updateGlobalVersion();
    return { status: 200, deleted: toDelete.length, updated: newItems.length };
  } catch (error) {
    console.error('Bulk update failed:', error);
    throw error;
  }
};

export const bulkUpdateItineraryDay = async (
  day,
  newItems,
  { expectedRemovedIds, expectedTripId } = {}
) => {
  try {
    await assertCurrentTripWritable();
    const tripId = await resolveTripId();
    if (!tripId) throw new Error('請先選擇旅程');

    const targetDay = Number(day);
    if (!Number.isFinite(targetDay)) throw new Error('Day 格式不正確');

    const batch = writeBatch(db);
    const itineraryRef = getTripCollectionRef(tripId, 'itinerary');
    const { data: currentItems } = await getItinerary();
    await assertJsonSyncTrip(tripId, expectedTripId);
    const currentDayItems = currentItems.filter(
      (item) => Number(item.day) === targetDay
    );
    const currentIds = currentDayItems.map((item) => item.id);
    const newIds = newItems.filter((item) => item.id).map((item) => item.id);

    const toDelete = currentDayItems.filter(
      (item) => !newIds.includes(item.id)
    );
    assertPreviewedRemoval(toDelete, expectedRemovedIds);
    toDelete.forEach((item) => {
      batch.delete(getTripDocRef(tripId, 'itinerary', item.id));
    });

    newItems.forEach((item, index) => {
      const { id, ...content } = item;
      delete content.startTime;
      delete content.endTime;
      delete content.updatedAt;
      delete content.tripId;
      const payload = {
        ...content,
        day: targetDay,
        order: Number(content.order) || index + 1,
        tripId,
        updatedAt: serverTimestamp(),
      };

      if (id && currentIds.includes(id)) {
        batch.update(getTripDocRef(tripId, 'itinerary', id), payload);
      } else {
        const docRef = id ? doc(itineraryRef, id) : doc(itineraryRef);
        batch.set(docRef, payload);
      }
    });

    await batch.commit();
    await updateGlobalVersion();
    return { status: 200, deleted: toDelete.length, updated: newItems.length };
  } catch (error) {
    console.error('Day bulk update failed:', error);
    throw error;
  }
};

export const bulkPatchItineraryCoordinates = async (items) => {
  await assertCurrentTripWritable();
  const tripId = await resolveTripId();
  if (!tripId) throw new Error('請先選擇旅程');

  const batch = writeBatch(db);
  items.forEach(({ id, geo }) => {
    if (!id) throw new Error('景點缺少 ID');
    batch.update(getTripDocRef(tripId, 'itinerary', id), {
      'geo.lat': Number(geo.lat),
      'geo.lng': Number(geo.lng),
      tripId,
      updatedAt: serverTimestamp(),
    });
  });
  await batch.commit();
  await updateGlobalVersion();
  return { status: 200, updated: items.length };
};

// The query and transaction can read identical Firestore maps in different key orders.
const sameFirestoreData = (left, right) => {
  if (Object.is(left, right)) return true;
  if (!left || !right || typeof left !== 'object' || typeof right !== 'object')
    return false;

  const prototype = Object.getPrototypeOf(left);
  if (prototype !== Object.getPrototypeOf(right)) return false;
  if (Array.isArray(left)) {
    return (
      left.length === right.length &&
      left.every((value, index) => sameFirestoreData(value, right[index]))
    );
  }
  if (prototype !== Object.prototype && prototype !== null) {
    if (typeof left.isEqual === 'function') return left.isEqual(right);
    if (typeof left.toJSON === 'function')
      return sameFirestoreData(left.toJSON(), right.toJSON());
  }
  const keys = Object.keys(left);
  return (
    keys.length === Object.keys(right).length &&
    keys.every(
      (key) =>
        Object.hasOwn(right, key) && sameFirestoreData(left[key], right[key])
    )
  );
};

export const getItineraryAIFillSnapshot = async (tripId) => {
  if (!tripId || (await resolveTripId()) !== tripId) {
    throw new Error('請重新選擇要編輯的旅程。');
  }
  const metadataRef = getTripMetadataRef(tripId, 'travel');
  const metadata = (await getDocFromServer(metadataRef)).data();
  const [entries, config] = await Promise.all([
    getDocsFromServer(getTripCollectionRef(tripId, 'itinerary')),
    getDocFromServer(getTripDayConfigRef(tripId)),
  ]);
  if (entries.empty) {
    const legacyItems = await getDocsFromServer(
      query(collection(db, 'itinerary'), where('tripId', '==', tripId))
    );
    if (!legacyItems.empty) {
      throw new Error('這趟旅程仍使用舊版行程資料，請先遷移至目前旅程。');
    }
  }

  const latestMetadata = await getDocFromServer(metadataRef);
  if (!sameFirestoreData(metadata, latestMetadata.data())) {
    throw new ItineraryAIFillConflictError();
  }

  return {
    tripId,
    metadata,
    items: entries.docs.map((entry) => ({ ...entry.data(), id: entry.id })),
    dayConfigs: config.data()?.list || [],
  };
};

export const applyItineraryAIFill = async ({
  snapshot,
  changes,
  dayStarts,
}) => {
  const { tripId } = snapshot;
  const tripRef = doc(db, 'trips', tripId);
  const versionRef = getTripMetadataRef(tripId, 'travel');
  const configRef = getTripDayConfigRef(tripId);
  const entries = changes.map((change) => ({
    ...change,
    ref: getTripDocRef(tripId, 'itinerary', change.id),
  }));
  await runTransaction(db, async (transaction) => {
    if ((await resolveTripId()) !== tripId)
      throw new Error('旅程已切換，請重新開啟 AI 填入。');
    const [trip, metadata, config, ...documents] = await Promise.all([
      transaction.get(tripRef),
      transaction.get(versionRef),
      transaction.get(configRef),
      ...entries.map(({ ref }) => transaction.get(ref)),
    ]);
    if (!trip.exists() || trip.data()?.status === 'archived') {
      throw new Error('找不到可編輯的旅程。');
    }
    const dayConfigs = config.data()?.list || [];
    const metadataData = metadata.data();
    if (
      !sameFirestoreData(metadataData, snapshot.metadata) ||
      !sameFirestoreData(dayConfigs, snapshot.dayConfigs)
    ) {
      throw new ItineraryAIFillConflictError();
    }
    entries.forEach(({ current, id }, index) => {
      const entry = documents[index];
      if (
        current
          ? !entry.exists() ||
            !sameFirestoreData({ ...entry.data(), id }, current)
          : entry.exists()
      ) {
        throw new ItineraryAIFillConflictError();
      }
    });

    for (const { ref, current, fields } of entries) {
      const data = { ...fields, tripId, updatedAt: serverTimestamp() };
      if (current) transaction.update(ref, data);
      else transaction.set(ref, data);
    }
    if (dayStarts.length) {
      const startByDay = new Map(
        dayStarts.map(({ day, start }) => [day, start])
      );
      transaction.update(configRef, {
        list: dayConfigs.map((day) =>
          startByDay.has(Number(day.day))
            ? { ...day, start: startByDay.get(Number(day.day)) }
            : day
        ),
        updatedAt: serverTimestamp(),
      });
    }
    transaction.set(
      versionRef,
      {
        lastUpdate: Math.max(
          Date.now(),
          Number(metadataData?.lastUpdate) + 1 || 0
        ),
      },
      { merge: true }
    );
  });
};

// ==========================================
// 2. 每日設定管理 (Configs)
// ==========================================

/**
 * [READ] 取得每日出發時間設定
 */
export const getDayConfigs = () => {
  return new Promise(async (resolve, reject) => {
    try {
      const tripId = await resolveTripId();
      if (tripId) {
        let snap = await getDoc(getTripDayConfigRef(tripId));
        if (!snap.exists()) {
          snap = await getDoc(getLegacyTripDayConfigRef(tripId));
        }
        if (!snap.exists()) {
          snap = await getDoc(getLegacyGlobalDayConfigRef());
        }
        const data = snap.exists()
          ? [{ id: 'dayConfigs', ...snap.data(), tripId }]
          : [];
        resolve({ status: 200, data });
        return;
      }

      resolve({ status: 200, data: [] });
    } catch (error) {
      reject(error);
    }
  });
};

/**
 * [PATCH] 更新特定天數的出發時間
 * @param {string} id - 文件 ID (例如 'dayConfigs')
 * @param {Object} params - 例如 { list: [...] }
 */
export const patchDayConfig = (id, params) => {
  return new Promise(async (resolve, reject) => {
    try {
      await assertCurrentTripWritable();
      const tripId = await resolveTripId();
      const docRef = tripId
        ? getTripDayConfigRef(tripId)
        : doc(db, 'configs', id);
      await setDoc(
        docRef,
        {
          ...params,
          ...(tripId ? { tripId } : {}),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      // 自動更新全域版本
      await updateGlobalVersion();
      resolve({ status: 200 });
    } catch (error) {
      reject(error);
    }
  });
};
