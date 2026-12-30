// The light behind the pages. You choose in Settings what it goes by: the page, the tab or the time of day.
import { useEffect } from "react";
import { read } from "./storage";

export type Light = "page" | "tab" | "clock";
export const lights: Array<[id: Light, name: string, about: string]> = [["page", "Per page", "Logs near the surface, the Library on the reef, Stats in the open blue, Settings in the evening"], ["tab", "Deeper per tab", "The first tab is light, and the last one deep, with a little glowing plankton"], ["clock", "By the clock", "Warm in the morning, bright at midday, pink in the evening, dark at night"]];
const ofPage: Record<string, string> = { logs: "surface", stats: "blue", settings: "evening" };
export const moodAt = (hour: number) => (hour >= 6 && hour < 10 ? "morning" : hour >= 10 && hour < 17 ? "midday" : hour >= 17 && hour < 21 ? "evening" : "night");

const now = { page: "home", tab: 0 };
export function shine(change: Partial<typeof now> = {}) {
  Object.assign(now, change);
  const by = read<Light>("dd-light", "page");
  document.documentElement.dataset.mood = by === "clock" ? moodAt(new Date().getHours()) : by === "tab" ? (now.page === "home" ? "reef" : `deep${now.tab}`) : ofPage[now.page] || "reef";
}
// From 0 at the first tab to 3 at the last one.
export const useDepth = (at: number, many: number) => useEffect(() => shine({ tab: many < 2 ? 0 : Math.round((Math.max(0, at) / (many - 1)) * 3) }), [at, many]);
export function useLight(page: string) {
  useEffect(() => {
    shine({ page });
    const again = () => shine();
    const timer = window.setInterval(again, 300_000);
    document.addEventListener("visibilitychange", again);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", again); };
  }, [page]);
}
