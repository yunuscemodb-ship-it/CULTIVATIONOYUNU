const CACHE_NAME = "olumsuzluk-yolu-v12";
const ASSETS = ["./", "./index.html", "./style.css", "./data.js", "./engine.js", "./ui.js", "./manifest.json"];

self.addEventListener("install", e => {
    e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(ASSETS)));
    self.skipWaiting();
});

self.addEventListener("fetch", e => {
    e.respondWith(caches.match(e.request).then(res => res || fetch(e.request)));
});
