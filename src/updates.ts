// New versions: found in the background, and only started when you say so.
import { useSyncExternalStore } from "react";

let waiting: ServiceWorker | null = null;
const listeners = new Set<() => void>();
const found = (worker: ServiceWorker | null) => { waiting = worker; listeners.forEach((tell) => tell()); };
const online = import.meta.env.PROD && import.meta.env.MODE !== "onefile" && "serviceWorker" in navigator;

export function startUpdates() {
  if (!online) return;
  void navigator.serviceWorker.register("/sw.js").then((registration) => {
    const check = () => { if (registration.waiting && navigator.serviceWorker.controller) found(registration.waiting); };
    check();
    registration.addEventListener("updatefound", () => registration.installing?.addEventListener("statechange", check));
  }).catch(() => {});
}
export const useUpdateReady = () => useSyncExternalStore((tell) => { listeners.add(tell); return () => { listeners.delete(tell); }; }, () => waiting !== null);

export function applyUpdate() {
  navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
  waiting?.postMessage("update");
}
export async function checkForUpdate(): Promise<string> {
  const registration = online ? await navigator.serviceWorker.getRegistration().catch(() => undefined) : undefined;
  if (!registration) return "This copy can't look for updates. The installed app can.";
  try { await registration.update(); } catch { return "You are offline. Connect and try again."; }
  return registration.installing || registration.waiting ? "A new version is on its way." : "You have the latest version.";
}
