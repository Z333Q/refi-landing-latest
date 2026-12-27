const CACHE_NAME = 'refi-trading-v3';
self.addEventListener('install', () => {
  self.skipWaiting();
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    const stale = names.filter((name) => name !== CACHE_NAME);
    await Promise.all(stale.map((name) => caches.delete(name)));
    await self.clients.claim();
    if (stale.length > 0) {
      // Reload open tabs once so nobody is left on the old blank page.
      // Do not await navigate(): it would block activation.
      const tabs = await self.clients.matchAll({ type: 'window' });
      tabs.forEach((tab) => { tab.navigate(tab.url).catch(() => {}); });
    }
  })());
});
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  // Pages: always the live version. The saved copy is only for offline.
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok && url.pathname === '/') {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put('/', copy)));
        }
        return response;
      } catch (error) {
        return (await caches.match('/')) || Response.error();
      }
    })());
    return;
  }
  // Hashed build files never change, so a saved copy is safe.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith((async () => {
      const saved = await caches.match(request);
      if (saved) return saved;
      const response = await fetch(request);
      const type = response.headers.get('content-type') || '';
      if (response.ok && !type.includes('text/html')) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
      }
      return response;
    })());
  }
});
