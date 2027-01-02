const CACHE_NAME = 'zhouyi-offline-v1.0.1';

const TAROT_ASSETS = Array.from({ length: 22 }, (_, i) => `./assets/tarot/ar${String(i).padStart(2, '0')}.svg`);

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './css/style.css',
  './js/app.js',
  './js/mobile-bridge.js',
  './js/reading-guide.js',
  './js/practical-reading.js',
  './js/reading-topics.js',
  './js/yao-text.js',
  './js/yao-guide.js',
  './js/engines/calendar.js',
  './js/engines/yijing-data.js',
  './js/engines/zhouyi.js',
  './js/engines/meihua.js',
  './js/engines/xiaoliuren.js',
  './js/engines/daliuren.js',
  './js/engines/lingqian.js',
  './js/engines/tarot.js',
  './assets/landscape.svg',
  './assets/coins/coin-front.png',
  './assets/coins/coin-back.png',
  ...TAROT_ASSETS,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('zhouyi-offline-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((res) => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
