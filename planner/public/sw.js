// Yalnızca statik dosyaları saklar; kişisel sayfalar hiçbir zaman önbelleğe yazılmaz.
const C = 'planner-v1';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.add('offline.html')).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') return e.respondWith(fetch(r).catch(() => caches.match('offline.html')));
  if (u.pathname.includes('/assets/')) e.respondWith(caches.match(r).then(h => h || fetch(r).then(f => {
    if (f.ok) { const k = f.clone(); caches.open(C).then(c => c.put(r, k)); }
    return f;
  })));
});
self.addEventListener('notificationclick', e => { e.notification.close(); if (e.notification.data) e.waitUntil(self.clients.openWindow(e.notification.data)); });
