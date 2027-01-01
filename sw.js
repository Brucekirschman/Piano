// Fixed copy of sw.js for github.com/Brucekirschman/Piano (main).
// Changes vs. the file on GitHub:
// 1. Added the missing comma after './piano-v6.2.html'.
// 2. Cache name changed from the fixed 'Piano' to a versioned name 'Piano-v6.3-1'.
// 3. Keeps the original fetch pattern: cache first, then a network refresh in the background.
const CACHE_NAME = 'Piano-v6.3-1';
const ASSETS = [
  './',
  './piano-v5.6.html',
  './piano-v5.8.html',
  './piano-v6.html',
  './piano-v6.2.html',
  './piano-v6.3.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(ASSETS.map((asset) => cache.add(asset))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME)
              .then((cache) => cache.put(event.request, copy))
              .catch(() => {});
          }
          return response;
        })
        .catch(() => cached || new Response('Offline', { status: 503, statusText: 'Offline' }));
      return cached || networkFetch;
    })
  );
});
