/* Safa Glass v26 - network-first for pages so new trackers and fixes always land */
const CACHE = 'safa-glass-v26';
const CORE = [
  './', './index.html', './manifest.json',
  './assets/hero-building.png', './assets/louvre.png', './assets/partition.png',
  './assets/shopfront.png', './assets/sliding-door.png', './assets/sliding-window.png',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; /* API calls pass straight through */

  const accept = e.request.headers.get('accept') || '';
  const isPage = e.request.mode === 'navigate' || accept.includes('text/html') ||
                 url.pathname.endsWith('/') || url.pathname.endsWith('index.html');

  if (isPage) {
    e.respondWith(
      fetch(e.request).then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      }).catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request).then(hit => {
      const net = fetch(e.request).then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
