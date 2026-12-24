// Offline copy of the fire and emergency page. The latest version always wins: the saved copy is only used
// when there is no signal, or when the network takes longer than 4 seconds.
const CACHE = 'nook-fire';
const FILES = ['./', 'roboto-slab.woff2', 'nook-fire-and-emergency-plan.pdf'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(new Request(f, { cache: 'reload' })).catch(() => {})))));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = () => cache.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? cache.match('./') : undefined));
    const live = fetch(e.request, { cache: 'no-cache' }).then(r => {
      if (r.ok && r.status === 200) e.waitUntil(cache.put(url.origin + url.pathname, r.clone()));
      return r;
    });
    live.catch(() => {});
    const slow = new Promise(res => setTimeout(res, 4000));
    try {
      const first = await Promise.race([live, slow]);
      if (first) return first;
      return (await saved()) || (await live);
    } catch (err) {
      const copy = await saved();
      if (copy) return copy;
      throw err;
    }
  })());
});
