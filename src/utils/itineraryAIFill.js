import { v4 as uuid } from 'uuid';
import {
  ITINERARY_CATEGORY_OPTIONS,
  ITINERARY_TYPE_OPTIONS,
  getItineraryTypeOption,
} from '../constants/itineraryOptions.js';
import { ITINERARY_JSON_ALLOWED_FIELDS } from './itineraryJsonAssistant.js';
import { calculateDayItinerary, timeToMinutes } from './itinerarySchedule.js';
import {
  buildGoogleMapsPointUrl,
  parseGoogleMapsPin,
} from './googleMapsRoute.js';

export const AI_FILL_MAX_ITEMS = 200;
export const AI_FILL_FORMAT_VERSION = 1;

export class ItineraryAIFillConflictError extends Error {
  constructor() {
    super('行程或日期已更新，請重新產生預覽後再套用。');
  }
}

export const parseAIFillJson = (text) => {
  const source = text.trim();
  const fenced = source.match(/^```(?:json)?\s*\n([\s\S]*?)\n```$/i);
  try {
    return JSON.parse(fenced?.[1] ?? source);
  } catch {
    throw new Error('請貼上完整的行程 JSON，或選取 JSON 檔案。');
  }
};

export const isHttpsUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
};

const isRecord = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const isFileReference = (value) => /^file:[^/\\\r\n]+$/.test(value);
const isNewKey = (value) =>
  typeof value === 'string' && /^new:[a-zA-Z0-9_-]{1,60}$/.test(value);
const isImageReference = (value) =>
  typeof value === 'string' && (isHttpsUrl(value) || isFileReference(value));
const isMinuteCount = (value) => Number.isInteger(value) && value >= 0;
export const hasItineraryCoordinates = (geo) =>
  Number.isFinite(geo?.lat) &&
  Math.abs(geo.lat) <= 90 &&
  Number.isFinite(geo?.lng) &&
  Math.abs(geo.lng) <= 180;
const types = ITINERARY_TYPE_OPTIONS.map(({ value }) => value);
const categories = ITINERARY_CATEGORY_OPTIONS.map(({ value }) => value);
const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const textFields = [
  'location',
  'description',
  'detail',
  'parentId',
  'map',
  'cover',
];

const validateItem = (raw, index, current) => {
  const label = `第 ${index + 1} 筆`;
  const fail = (field, message) => {
    throw new Error(`${label}的 ${field} ${message}`);
  };

  if (!isRecord(raw)) throw new Error(`${label}必須是行程物件。`);
  if ('day' in raw && (!Number.isInteger(raw.day) || raw.day < 1))
    fail('day', '必須是正整數。');
  for (const key of Object.keys(raw)) {
    if (!ITINERARY_JSON_ALLOWED_FIELDS.includes(key)) {
      fail(key, '不是可匯入的欄位。');
    }
  }
  for (const field of textFields) {
    if (field in raw && typeof raw[field] !== 'string')
      fail(field, '必須是文字。');
  }
  for (const field of ['duration', 'delay']) {
    if (field in raw && !isMinuteCount(raw[field]))
      fail(field, '必須是非負整數分鐘。');
  }
  if ('order' in raw && (!Number.isInteger(raw.order) || raw.order < 1))
    fail('order', '必須是正整數。');
  if (
    'fixedStartTime' in raw &&
    raw.fixedStartTime !== '' &&
    (typeof raw.fixedStartTime !== 'string' ||
      !/^\d{2}:\d{2}$/.test(raw.fixedStartTime) ||
      timeToMinutes(raw.fixedStartTime) === null)
  )
    fail('fixedStartTime', '請使用 HH:mm 或空字串。');
  if ('type' in raw && !types.includes(raw.type) && raw.type !== current?.type)
    fail('type', '請使用 point、transport 或 free。');
  if (
    'category' in raw &&
    !categories.includes(raw.category) &&
    raw.category !== current?.category
  )
    fail('category', '不在 Guidebook 的分類清單中。');
  if (raw.map && !isHttpsUrl(raw.map) && raw.map !== current?.map)
    fail('map', '必須是 HTTPS 導航連結。');
  if (raw.cover && raw.cover !== current?.cover && !isImageReference(raw.cover))
    fail('cover', '必須是 HTTPS 圖片連結或 file:檔名。');
  if (
    'images' in raw &&
    (!Array.isArray(raw.images) ||
      raw.images.some(
        (image) =>
          typeof image !== 'string' ||
          !(isImageReference(image) || current?.images?.includes(image))
      ))
  )
    fail('images', '必須是 HTTPS 圖片連結或 file:檔名組成的陣列。');
  if (
    'geo' in raw &&
    (!isRecord(raw.geo) ||
      Object.keys(raw.geo).some(
        (key) => !['lat', 'lng', 'placeId'].includes(key)
      ) ||
      !hasItineraryCoordinates(raw.geo) ||
      ('placeId' in raw.geo && typeof raw.geo.placeId !== 'string'))
  )
    fail('geo', '請提供有效的 lat、lng 與選填的 placeId。');
  if (
    'nextDrive' in raw &&
    (!isRecord(raw.nextDrive) ||
      Object.keys(raw.nextDrive).some((key) => !['time', 'km'].includes(key)) ||
      ('time' in raw.nextDrive && !isMinuteCount(raw.nextDrive.time)) ||
      ('km' in raw.nextDrive && typeof raw.nextDrive.km !== 'string'))
  )
    fail('nextDrive', '請使用整數 time 和字串 km。');
};

export const buildAIFillPreview = (
  payload,
  { tripId, items, dayConfigs, makeId = uuid }
) => {
  if (
    payload?.formatVersion !== undefined &&
    payload.formatVersion !== AI_FILL_FORMAT_VERSION
  ) {
    throw new Error('匯入格式版本不符，請依目前的行程匯入規格重新產出。');
  }
  if (payload?.tripId !== undefined && payload.tripId !== tripId) {
    throw new Error('匯入資料指定了另一趟旅程，請核對旅程後重試。');
  }
  const rows = Array.isArray(payload) ? payload : payload?.items;
  if (
    !Array.isArray(rows) ||
    rows.length < 1 ||
    rows.length > AI_FILL_MAX_ITEMS
  ) {
    throw new Error(`請提供 1–${AI_FILL_MAX_ITEMS} 筆行程。`);
  }

  const currentById = new Map(items.map((item) => [item.id, item]));
  const dayByNumber = new Map(
    dayConfigs.map((config) => [Number(config.day), config])
  );
  const lastOrderByDay = new Map();
  for (const item of [...items, ...rows]) {
    const day = Number(item?.day);
    const order = Number(item?.order) || 0;
    lastOrderByDay.set(day, Math.max(lastOrderByDay.get(day) || 0, order));
  }
  const newIds = new Map();
  const usedIds = new Set();
  const newStops = new Set();
  const changes = rows.flatMap((raw, index) => {
    const current = currentById.get(raw?.id);
    validateItem(raw, index, current);
    if ('id' in raw && !current && !isNewKey(raw.id))
      throw new Error(
        `第 ${index + 1} 筆的 id 無法在這趟旅程找到。新增行程時請省略 id，或使用 new:識別碼。`
      );
    if (raw.id && usedIds.has(raw.id))
      throw new Error(`第 ${index + 1} 筆的 id 重複。`);
    if (raw.id) usedIds.add(raw.id);
    const id = current?.id || makeId();
    if (!current && raw.id) newIds.set(raw.id, id);
    const { id: _id, ...fields } = raw;
    const day = raw.day ?? Number(current?.day);
    if (!Number.isInteger(day) || !dayByNumber.has(day))
      throw new Error(`第 ${index + 1} 筆的 day 不在這趟旅程的日期中。`);
    if (current && Number(current.day) !== day)
      throw new Error(
        `第 ${index + 1} 筆的 day 與原日期不同。請先在行程列表移動該項目。`
      );

    const location = (raw.location ?? current?.location ?? '').trim();
    if (!location) throw new Error(`第 ${index + 1} 筆缺少活動名稱。`);

    if ('location' in fields) fields.location = location;
    // The traveler's detail view renders HTML. AI imports accept plain text.
    if ('detail' in fields && fields.detail !== current?.detail) {
      fields.detail = fields.detail.replace(
        /[&<>]/g,
        (char) => htmlEntities[char]
      );
    }
    if (fields.nextDrive)
      fields.nextDrive = { ...current?.nextDrive, ...fields.nextDrive };
    if (fields.map && !fields.geo && !hasItineraryCoordinates(current?.geo)) {
      const pin = parseGoogleMapsPin(fields.map);
      if (pin) fields.geo = pin;
    }
    if (fields.geo) fields.geo = { ...current?.geo, ...fields.geo };
    if (fields.geo && !('map' in fields) && !current?.map) {
      const url = new URL(buildGoogleMapsPointUrl(fields.geo));
      if (fields.geo.placeId)
        url.searchParams.set('query_place_id', fields.geo.placeId);
      fields.map = url.href;
    }

    if (!current) {
      const type = fields.type || 'point';
      const stopKey = JSON.stringify([day, location, raw.fixedStartTime || '']);
      if (newStops.has(stopKey)) {
        throw new Error(
          `Day ${day} 的「${location}」在本批出現同名同時段的行程。`
        );
      }
      newStops.add(stopKey);
      const duplicate = items.some(
        (item) =>
          Number(item.day) === day &&
          item.location?.trim() === location &&
          (item.fixedStartTime || '') === (raw.fixedStartTime || '')
      );
      if (duplicate) {
        throw new Error(
          `Day ${day} 已有同名且同時段的「${location}」。請用現有 id 更新。`
        );
      }
      if (!fields.order) {
        fields.order = (lastOrderByDay.get(day) || 0) + 1;
        lastOrderByDay.set(day, fields.order);
      }
      return [
        {
          id,
          day,
          current,
          fields: {
            type,
            category: getItineraryTypeOption(type).defaultCategory,
            duration: 0,
            ...fields,
            day,
          },
        },
      ];
    }
    delete fields.day;
    for (const field of Object.keys(fields)) {
      if (JSON.stringify(fields[field]) === JSON.stringify(current[field]))
        delete fields[field];
    }
    return Object.keys(fields).length ? [{ id, day, current, fields }] : [];
  });

  const nextById = new Map(currentById);
  for (const { id, current, fields } of changes) {
    if (newIds.has(fields.parentId))
      fields.parentId = newIds.get(fields.parentId);
    nextById.set(id, { ...current, ...fields, id });
  }
  const affectedDays = new Set(changes.map(({ day }) => day));
  const dayStarts = [];
  const scheduledById = new Map();
  for (const day of affectedDays) {
    const before = items.filter((item) => Number(item.day) === day);
    const after = [...nextById.values()].filter(
      (item) => Number(item.day) === day
    );
    for (const item of after) {
      if (
        !item.parentId ||
        !changes.some(({ id }) => id === item.id || id === item.parentId)
      )
        continue;
      const parent = nextById.get(item.parentId);
      if (!parent || Number(parent.day) !== day || parent.parentId)
        throw new Error(`「${item.location}」需要同一天的主行程作為上層。`);
    }
    const config = dayByNumber.get(day);
    const first = after
      .filter((item) => !item.parentId)
      .sort((a, b) => a.order - b.order)[0];
    let start = config.start || '09:00';
    const firstFixed = timeToMinutes(first?.fixedStartTime);
    if (
      !before.length &&
      firstFixed !== null &&
      firstFixed < (timeToMinutes(start) ?? 540)
    ) {
      start = first.fixedStartTime;
      dayStarts.push({ day, start });
    }
    for (const item of calculateDayItinerary(after, start)) {
      scheduledById.set(item.id, item);
    }
  }

  const previewRows = changes.map((change) => ({
    ...change,
    item: scheduledById.get(change.id),
  }));
  const days = [...affectedDays]
    .sort((left, right) => left - right)
    .map((day) => {
      const rows = previewRows.filter((change) => change.day === day);
      const updated = rows.filter(({ current }) => Boolean(current)).length;
      const warnings = [...scheduledById.values()]
        .filter(
          (item) => Number(item.day) === day && item.fixedTimeLateMinutes > 0
        )
        .map(
          (item) =>
            `Day ${day}「${item.location}」會比固定開始時間晚 ${item.fixedTimeLateMinutes} 分鐘。`
        );
      return {
        day,
        date: dayByNumber.get(day).date,
        rows,
        created: rows.length - updated,
        updated,
        kept: items.filter((item) => Number(item.day) === day).length - updated,
        withoutCoordinates: rows.filter(
          ({ item }) =>
            (item.type || 'point') === 'point' &&
            !hasItineraryCoordinates(item.geo)
        ).length,
        start: dayStarts.find((entry) => entry.day === day)?.start,
        warnings,
      };
    });
  return {
    changes: previewRows,
    dayStarts,
    days,
    warnings: days.flatMap(({ warnings }) => warnings),
  };
};

export const getAIFillImageSources = (changes) => [
  ...new Set(
    changes
      .flatMap(({ current, fields }) => [
        fields.cover !== current?.cover ? fields.cover : '',
        ...(fields.images || []).filter(
          (source) => !current?.images?.includes(source)
        ),
      ])
      .filter(Boolean)
  ),
];
