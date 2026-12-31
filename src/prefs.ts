// What you choose in Settings about how the app starts and what it shows. Each has a calm default, and stays on this device.
import { read, write } from "./storage";

export const starts = [["home", "Home"], ["logs", "Logs"], ["wildlife", "Library"], ["stats", "Stats"]] as const;
export const moments = [["last", "As you left it"], ["day", "By day"], ["night", "At night"], ["clock", "By the clock"]] as const;
const defaults = { start: "home" as (typeof starts)[number][0], moment: "last" as (typeof moments)[number][0], dutch: true, party: true, stop: false };
export type Prefs = typeof defaults;

export function pref<K extends keyof Prefs>(key: K): Prefs[K] {
  const value = read<Prefs[K]>(`dd-pref-${key}`, defaults[key]);
  const allowed: readonly unknown[] = key === "start" ? starts.map(([id]) => id) : key === "moment" ? moments.map(([id]) => id) : [true, false];
  return allowed.includes(value) ? value : defaults[key];
}
export const setPref = <K extends keyof Prefs>(key: K, value: Prefs[K]) => write(`dd-pref-${key}`, value);

// Wildlife by day or at night. By the clock it is night from seven in the evening until seven in the morning.
export function momentNow(last: "day" | "night", hour = new Date().getHours()): "day" | "night" {
  const wanted = pref("moment");
  return wanted === "last" ? last : wanted === "clock" ? (hour >= 19 || hour < 7 ? "night" : "day") : wanted;
}
