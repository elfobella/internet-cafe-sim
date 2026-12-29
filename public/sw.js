// Çevrimdışı oynama: sayfa ağdan (yoksa önbellekten), adında özet olan dosyalar önbellekten gelir.
const C = 'ikafe-dev', ALL = ['./']; // ikisini de derleme doldurur (vite.config.js)
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(ALL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('ikafe-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const put = r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; };
  if (u.pathname.includes('/assets/')) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(put)));
  else e.respondWith(fetch(e.request).then(put).catch(() => caches.match(e.request).then(r => r || caches.match('./'))));
});
