// New versions: they download in the background, and only start when you say so.
import { useSyncExternalStore } from "react";
import { read, write } from "./storage";

type News = { version: string; later: boolean } | null;
let news: News = null, ready: ServiceWorker | null = null;
const listeners = new Set<() => void>();
const tell = (next: News) => { news = next; listeners.forEach((one) => one()); };
const online = import.meta.env.PROD && import.meta.env.MODE !== "onefile" && "serviceWorker" in navigator;

// One question to a worker, one answer. An older worker may not answer at all.
const ask = <T,>(worker: ServiceWorker, question: string) => new Promise<T | null>((resolve) => {
  const { port1, port2 } = new MessageChannel();
  port1.onmessage = (event) => resolve(event.data as T);
  window.setTimeout(() => resolve(null), 3000);
  worker.postMessage(question, [port2]);
});

// A new version waits, or was already started by the browser while the app was closed. Then your own version still shows.
async function look(registration: ServiceWorkerRegistration) {
  const { waiting, active } = registration;
  if (!navigator.serviceWorker.controller) return;
  const worker = waiting || active;
  const about = worker && await ask<{ version: string; isNew: boolean }>(worker, "version");
  if (!worker || !(waiting || about?.isNew)) return;
  ready = worker;
  const version = about?.version || "";
  tell({ version, later: read("dd-later", "") === version && version !== "" });
}
const settled = (worker: ServiceWorker) => new Promise<void>((resolve) => {
  const check = () => { if (worker.state !== "installing") resolve(); };
  worker.addEventListener("statechange", check);
  check();
});

export function startUpdates() {
  if (!online) return;
  void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then((registration) => {
    // Some browsers and private windows allow no worker at all.
    if (!registration) return;
    void look(registration);
    registration.addEventListener("updatefound", () => { const { installing } = registration; if (installing) void settled(installing).then(() => look(registration)); });
    // An app on a home screen can stay open for days: look again when you come back to it.
    let last = Date.now();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState !== "visible" || Date.now() - last < 36e5) return;
      last = Date.now();
      void registration.update().catch(() => {});
    });
  }).catch(() => {});
}
export const useUpdate = () => useSyncExternalStore((listen) => { listeners.add(listen); return () => { listeners.delete(listen); }; }, () => news);

// Later is later, not never: Settings keeps offering it.
export function later() {
  if (!news) return;
  write("dd-later", news.version);
  tell({ ...news, later: true });
}
export async function applyUpdate() {
  if (!ready) return;
  // A worker that still waits takes over first; one that already runs only has to switch.
  const over = ready.state === "activated" ? Promise.resolve() : new Promise<void>((resolve) => navigator.serviceWorker.addEventListener("controllerchange", () => resolve(), { once: true }));
  await Promise.all([ask(ready, "update"), Promise.race([over, new Promise((resolve) => window.setTimeout(resolve, 5000))])]);
  window.location.reload();
}
export async function checkForUpdate(): Promise<string> {
  const registration = online ? await navigator.serviceWorker.getRegistration().catch(() => undefined) : undefined;
  if (!registration) return "This copy can't look for updates. The installed app can.";
  try { await registration.update(); } catch { return "You are offline. Connect and try again."; }
  if (registration.installing) await Promise.race([settled(registration.installing), new Promise((resolve) => window.setTimeout(resolve, 20000))]);
  await look(registration);
  return news ? "" : registration.installing ? "A new version is still coming in. Look again in a minute." : "You have the latest version.";
}
