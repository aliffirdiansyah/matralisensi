// Matra Lisensi berjalan penuh offline: semua file disimpan saat dipasang, dimuat dari cache, diperbarui di latar.
// Ubah file aplikasi = naikkan CACHE.
const CACHE = "matra-lisensi-v2";
const FILE = ["./", "index.html", "lisensi.js", "manifest.json", "ikon.svg", "ikon-192.png", "ikon-512.png"];

self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILE)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
    if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => {
        const baru = fetch(e.request).then(res => {
            if (res.ok) { const s = res.clone(); caches.open(CACHE).then(c => c.put(e.request, s)); }
            return res;
        });
        return r || baru;
    }));
});
