// The build fills in these two (see vite.config.ts).
const CACHE = `deepdive-${"__BUILD__"}`;
const FILES = /*__FILES__*/[];

// A browser starts a new worker by itself once the app is closed. The version you see only changes when you say so:
// this note holds the version you chose, and its files stay until you choose another.
const NOTE = "dd-chosen";
const chosen = async () => {
  const note = await caches.match("/chosen", { cacheName: NOTE });
  const name = note && await note.text();
  return name && await caches.has(name) ? name : "";
};
const choose = async (name) => (await caches.open(NOTE)).put("/chosen", new Response(name));

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((url) => new Request(url, { cache: "reload" })))));
});

self.addEventListener("message", (event) => {
  const [port] = event.ports;
  if (event.data === "update") event.waitUntil(choose(CACHE).then(() => self.skipWaiting()).then(() => port?.postMessage("done")));
  if (event.data === "version") event.waitUntil(chosen().then((name) => port?.postMessage({ version: CACHE.split("-")[1], isNew: name !== "" && name !== CACHE })));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    let keep = await chosen();
    if (!keep) await choose(keep = CACHE);
    const old = (await caches.keys()).filter((name) => name.startsWith("deepdive-") && name !== CACHE && name !== keep);
    await Promise.all(old.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

// Everything comes from this device first: the app needs no internet at all.
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== location.origin) return;
  const wanted = event.request.mode === "navigate" ? "/" : event.request;
  event.respondWith((async () => {
    const found = await caches.match(wanted, { cacheName: await chosen() || CACHE });
    return found || await caches.match(wanted, { cacheName: CACHE }) || fetch(event.request);
  })());
});
