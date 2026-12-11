/// <reference lib="webworker" />
import { precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkFirst } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { clientsClaim } from 'workbox-core';
import { initializeApp } from 'firebase/app';
import { getMessaging, onBackgroundMessage } from 'firebase/messaging/sw';
import {
  EXTERNAL_IMAGE_CACHE,
  IMGBB_IMAGE_CACHE,
} from './utils/itineraryImageCache';

declare let self: ServiceWorkerGlobalScope;

clientsClaim();

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting();
});

// 1. 讓 VitePWA 自動注入並快取本地靜態資源 (Index.html, JS, CSS 等)
precacheAndRoute(self.__WB_MANIFEST);

// ImgBB 可能將暫時錯誤以圖片回傳。使用新快取，並重新向圖床驗證回應。
registerRoute(
  ({ request, url }) =>
    request.destination === 'image' && url.origin === 'https://i.ibb.co',
  new NetworkFirst({
    cacheName: IMGBB_IMAGE_CACHE,
    networkTimeoutSeconds: 3,
    fetchOptions: { cache: 'no-cache' },
    plugins: [
      {
        async fetchDidSucceed({ response }) {
          if (response.type !== 'opaque' && !response.ok) {
            throw new Error(`ImgBB image request failed (${response.status})`);
          }
          return response;
        },
      },
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
    ],
  })
);

registerRoute(
  ({ url }) => url.origin === 'https://firebasestorage.googleapis.com',
  new CacheFirst({
    cacheName: EXTERNAL_IMAGE_CACHE,
    plugins: [
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 60 * 60 * 24 * 30, // 30 Days
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
);

// 3. 初始化 Firebase Config
const firebaseConfig = {
  // @ts-ignore
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: 'guidebook-jeju.firebaseapp.com',
  projectId: 'guidebook-jeju',
  storageBucket: 'guidebook-jeju.firebasestorage.app',
  messagingSenderId: '537972388759',
  appId: '1:537972388759:web:eb81ce2b9d0db4fab14ad2',
};

const firebaseApp = initializeApp(firebaseConfig);
const messaging = getMessaging(firebaseApp);
const SYNC_TYPE = 'itineraryUpdated';
const PENDING_CACHE_NAME = 'guidebook-sync-signals';
const PENDING_REQUEST_URL = '/__guidebook_pending_itinerary_sync__';

const persistPendingSignal = async (data: Record<string, string>) => {
  const cache = await caches.open(PENDING_CACHE_NAME);
  await cache.put(
    PENDING_REQUEST_URL,
    new Response(JSON.stringify(data || {}), {
      headers: { 'Content-Type': 'application/json' },
    })
  );
};

const notifyClients = async (data: Record<string, string>) => {
  const clientList = await clients.matchAll({
    type: 'window',
    includeUncontrolled: true,
  });
  if (!clientList.length) {
    await persistPendingSignal(data);
    return;
  }
  clientList.forEach((client) => client.postMessage(data));
};

// 4. 背景收到 FCM 推播時的處理邏輯
onBackgroundMessage(messaging, (payload) => {
  console.log('【Guidebook 背景收到推播】', payload);

  if (payload.data?.type === SYNC_TYPE) {
    return notifyClients(payload.data);
  }

  if (payload.notification) return;

  const title = payload.data?.title || '旅程新動態';
  const options = {
    body: payload.data?.body || '收到一則新訊息',
    icon: '/192.png', // 使用 manifest 裡定義的 app icon
    badge: '/192.png',
    image: payload.data?.image,
  };

  self.registration.showNotification(title, options);
});
