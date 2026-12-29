// The build fills in these two (see vite.config.ts).
const CACHE = `deepdive-${"__BUILD__"}`;
const FILES = /*__FILES__*/[];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: "reload" })))));
});

// A new version waits until the person taps Update now, or closes the app.
self.addEventListener("message", (event) => {
  if (event.data === "update") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith("deepdive-") && key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

// Everything comes from this device first: the app needs no internet at all.
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin) return;
  const wanted = event.request.mode === "navigate" ? "/" : event.request;
  event.respondWith(caches.open(CACHE).then((cache) => cache.match(wanted)).then((found) => found || fetch(event.request)));
});
