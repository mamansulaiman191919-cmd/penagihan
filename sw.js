// Service worker: agar aplikasi bisa dipasang (instal) dan tetap bisa dibuka saat tidak ada sinyal.
// Strategi "jaringan dulu": bila ada sinyal selalu memakai versi terbaru, bila tidak ada baru memakai salinan tersimpan.
// Panggilan ke server data (Apps Script) berasal dari alamat lain, jadi tidak disentuh sama sekali.
const CACHE = 'penagihan-v2';
const INTI = ['./', 'index.html', 'config.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(INTI.map(u => c.add(u)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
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
