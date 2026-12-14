const CACHE_PREFIX = 'recipe-shopping-app-';
const CACHE = CACHE_PREFIX + 'v1';
const ROOT = self.registration.scope;
const APP = new URL('index.html', ROOT).href;
const ASSETS = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'].map(path => new URL(path, ROOT).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(CACHE_PREFIX) && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(ROOT)) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(APP, response.clone());
          return response;
        }
        return (await caches.match(APP)) || response;
      } catch {
        return (await caches.match(APP)) || Response.error();
      }
    })());
  } else if (ASSETS.includes(request.url)) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(CACHE);
          await cache.put(request, response.clone());
          return response;
        }
        return (await caches.match(request)) || response;
      } catch {
        return (await caches.match(request)) || Response.error();
      }
    })());
  }
});
