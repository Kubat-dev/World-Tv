// Yalnızca uygulamanın kendi dosyaları; önce ağ, bağlantı yoksa son kopya. Yayınlara dokunmaz.
const NAME = 'world-ai';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // no-cache: her dosyanın güncelliğini sor; yeni sayfa eski kodla karışmasın (değişmemişse 304 döner)
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const c = res.clone(); e.waitUntil(caches.open(NAME).then(x => x.delete(r, { ignoreSearch: true }).then(() => x.put(r, c)))); }
    return res;
  }).catch(async () => (await caches.match(r)) || Response.error()));
});
