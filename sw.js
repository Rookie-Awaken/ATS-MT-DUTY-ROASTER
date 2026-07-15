// Service Worker for MT Duty Roster Automation System
// Strategy: cache-first app shell, so the app fully works with zero
// connectivity after the first successful load (as required: this app
// must run in the field with no internet).

const CACHE_NAME = 'mt-duty-roster-v1';

// Core app-shell assets. Vite fingerprints JS/CSS at build time, so we
// only pre-cache the things we know the path of ahead of time; the
// fetch handler below falls back to caching everything else at runtime
// (runtime caching), which reliably covers hashed build assets.
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // Only handle GET requests; never intercept POST etc.
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;

      return fetch(event.request)
        .then((response) => {
          // Runtime-cache same-origin successful responses so subsequent
          // offline loads (including hashed JS/CSS bundles) are served
          // instantly without a network round trip.
          if (response && response.status === 200 && event.request.url.startsWith(self.location.origin)) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => {
          // Offline and not cached: for navigations, fall back to the
          // cached app shell so the SPA still boots and routes client-side.
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return undefined;
        });
    })
  );
});
