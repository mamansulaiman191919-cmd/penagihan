// Service worker: agar aplikasi tetap bisa dibuka saat tidak ada sinyal.
// Strategi "jaringan dulu": bila ada sinyal selalu memakai versi terbaru, bila tidak ada baru memakai salinan tersimpan.
// Panggilan ke server data (Apps Script) tidak disentuh sama sekali.
const CACHE = 'penagihan-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok) { const salin = res.clone(); caches.open(CACHE).then(c => c.put(r, salin)); }
      return res;
    }).catch(() => caches.match(r).then(m => m || caches.match('index.html') || caches.match('./')))
  );
});
