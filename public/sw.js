// Offline support — pages aur assets cache hote hain, app internet ke baghair bhi khulti hai.
const CACHE = 'pubg-tracker-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(clients.claim()));

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  const sameOrFont = url.origin === location.origin || url.hostname.includes('fonts.g');
  if (!sameOrFont) return;

  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r)
        .then((res) => {
          const c = res.clone();
          caches.open(CACHE).then((cc) => cc.put(r, c));
          return res;
        })
        .catch(() => caches.match(r).then((m) => m || caches.match('/')))
    );
    return;
  }

  e.respondWith(
    caches.match(r).then(
      (m) =>
        m ||
        fetch(r).then((res) => {
          if (res.ok) {
            const c = res.clone();
            caches.open(CACHE).then((cc) => cc.put(r, c));
          }
          return res;
        })
    )
  );
});
