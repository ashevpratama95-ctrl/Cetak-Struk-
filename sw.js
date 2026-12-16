const CACHE = 'struk-pln-v1';

self.addEventListener('install', (e) => {
    e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', './manifest.json'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
    e.waitUntil(caches.keys()
        .then(keys => Promise.all(keys.filter(k => k.startsWith('struk-pln-') && k !== CACHE).map(k => caches.delete(k))))
        .then(() => self.clients.claim()));
});

// Ambil dari internet dulu, pakai cache kalau offline.
// Hanya file aplikasi sendiri; data pelanggan dari Apps Script tidak disimpan.
self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
    e.respondWith(
        fetch(e.request).then(res => {
            if (res.ok) {
                const copy = res.clone();
                e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
            }
            return res;
        }).catch(() => caches.match(e.request))
    );
});
