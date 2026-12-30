// What a dive is, and everything that is worked out from the list of dives.
// What you can choose with one tap, in the order it is shown.
import type { Sighting } from "./sightings";
import { cleanStops, type Halt } from "./ascent";
import { courseIds } from "./training";

export const choices = {
  entry: ["shore", "boat", "jetty", "liveaboard", "lake", "pool", "other"], weather: ["sunny", "partly", "cloudy", "rain", "windy"], waves: ["none", "low", "medium", "big"],
  current: ["none", "light", "medium", "strong"], swell: ["none", "light", "medium", "strong"], sight: ["high", "average", "low"], feel: ["great", "good", "okay", "bad"], led: ["guide", "own"],
} as const;
export type Choice = keyof typeof choices;
export type Feel = (typeof choices.feel)[number];

// What dives of one course, trip or school have in common. A dive leaves these empty to follow its group.
export const shared = ["school", "area", "entry", "suit", "tank", "weight", "buddy", "gear"] as const;
export type Shared = Record<(typeof shared)[number], string>;
export type Group = Shared & { id: string; name: string; kind: "course" | "trip" | "school"; changed: number; example?: true; course?: string; agency?: "padi" | "ssi"; passed?: string; limit?: number; number?: string }; // which course and whose, the date and number of the certificate, and how deep it lets you go

export type Dive = Shared & Record<Choice, string> & {
  id: string;
  date: string; // 2026-08-14
  time?: string; // 09:30
  place: string;
  group: string; // the id of its group
  depth?: number; // metres
  minutes?: number;
  temp?: number; // °C
  vis?: number; // metres
  airIn?: number; // bar
  airOut?: number;
  animals: string[];
  skills: string[];
  module?: string; // what was trained: a part of a course, or a refresher. See training.ts
  stop?: true; // made a safety stop
  stops?: Halt[]; // how deep and how long, when you wrote that down. See ascent.ts
  night?: true;
  photos?: string[]; // the names of at most three, see photos.ts
  note: string;
  made: number; // when it was first logged, which orders dives of the same day
  changed: number;
  example?: true;
};

const numbers = { depth: [0, 400], minutes: [0, 1500], temp: [-3, 45], vis: [0, 200], airIn: [0, 400], airOut: [0, 400] } as const;
type NumberField = keyof typeof numbers;

const words = (value: unknown, most: number) => (typeof value === "string" ? value.trim().slice(0, most) : "");
// "18,5" and "18.5" are the same depth.
export const toNumber = (value: unknown, field: NumberField): number | undefined => {
  if (value === "" || value === null || value === undefined) return undefined;
  const found = Number(String(value).trim().replace(",", "."));
  const [low, high] = numbers[field];
  return Number.isFinite(found) && found >= low && found <= high ? found : undefined;
};

const realDate = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

const once = (value: unknown) => {
  const seen = new Set<string>();
  return (Array.isArray(value) ? value : []).map((name) => words(name, 60)).filter((name) => name && !seen.has(name.toLowerCase()) && seen.add(name.toLowerCase()));
};
const chosen = (from: Record<string, unknown>, field: Choice) => (choices[field] as readonly unknown[]).includes(from[field]) ? (from[field] as string) : "";
const cleanShared = (from: Record<string, unknown>): Shared => ({
  school: words(from.school, 120), area: words(from.area, 120), entry: chosen(from, "entry"), suit: words(from.suit, 60),
  tank: words(from.tank, 60), weight: words(from.weight, 60), buddy: words(from.buddy, 200), gear: words(from.gear, 400),
});

export function cleanGroup(raw: unknown): Group | null {
  if (!raw || typeof raw !== "object") return null;
  const from = raw as Record<string, unknown>;
  if (!words(from.id, 80) || !words(from.name, 80)) return null;
  return { ...cleanShared(from), id: words(from.id, 80), name: words(from.name, 80), kind: from.kind === "course" || from.kind === "school" ? from.kind : "trip", changed: Number(from.changed) || 0, ...(from.example === true ? { example: true as const } : {}),
    ...(courseIds.includes(words(from.course, 20)) ? { course: words(from.course, 20) } : {}), ...(from.agency === "padi" || from.agency === "ssi" ? { agency: from.agency } : {}), ...(realDate(from.passed) ? { passed: from.passed } : {}), ...(toNumber(from.limit, "depth") ? { limit: toNumber(from.limit, "depth") } : {}), ...(words(from.number, 40) ? { number: words(from.number, 40) } : {}) };
}

// A dive with what it follows from its group filled in, and back again.
export const fill = <T extends Shared>(dive: T, group?: Shared): T => (group ? { ...dive, ...Object.fromEntries(shared.map((key) => [key, dive[key] || group[key]])) } : dive);
export const strip = <T extends Shared>(dive: T, group?: Shared): T => (group ? { ...dive, ...Object.fromEntries(shared.map((key) => [key, dive[key].trim() === group[key] ? "" : dive[key]])) } : dive);

// Makes a tidy dive of anything: a filled in form, or a line of a backup. Only the date must be right.
export function cleanDive(raw: unknown): Dive | null {
  if (!raw || typeof raw !== "object") return null;
  const from = raw as Record<string, unknown>;
  if (!realDate(from.date) || !words(from.id, 80)) return null;
  const changed = Number(from.changed) || 0;
  // The first version had stars.
  const stars = Number(from.rating) || 0;
  const dive: Dive = {
    ...cleanShared(from), id: words(from.id, 80), date: from.date, place: words(from.place, 120), group: words(from.group, 80),
    weather: chosen(from, "weather"), waves: chosen(from, "waves"), current: chosen(from, "current"), swell: chosen(from, "swell"), sight: chosen(from, "sight"), led: chosen(from, "led"),
    feel: chosen(from, "feel") || (stars ? choices.feel[Math.min(3, Math.max(0, 5 - stars))] : ""),
    note: words(from.note, 8000), animals: once(from.animals), skills: once(from.skills), changed, made: Number(from.made) || changed,
  };
  if (typeof from.time === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(from.time)) dive.time = from.time;
  for (const field of Object.keys(numbers) as NumberField[]) {
    const value = toNumber(from[field], field);
    if (value !== undefined) dive[field] = value;
  }
  const photos = once(from.photos).filter((name) => /^[\w-]{6,60}$/.test(name)).slice(0, 3);
  if (photos.length) dive.photos = photos;
  if (words(from.module, 60)) dive.module = words(from.module, 60);
  const halts = cleanStops(from.stops);
  if (from.stop === true || (from.stop === undefined && halts.length)) { dive.stop = true; if (halts.length) dive.stops = halts; }
  if (from.night === true) dive.night = true;
  if (from.example === true) dive.example = true;
  return dive;
}

export const byDate = (a: Dive, b: Dive) => a.date.localeCompare(b.date) || (a.time || "").localeCompare(b.time || "") || a.made - b.made || a.id.localeCompare(b.id);

// The number of each dive, counted on from the dives made before this app.
export function numbered(dives: Dive[], before: number): Map<string, number> {
  return new Map([...dives].sort(byDate).map((dive, index) => [dive.id, before + index + 1]));
}

export type Met = { name: string; dives: Dive[]; loose: Sighting[] };
// How often you met it, as far as you know.
export const times = (one: Met) => one.dives.length + one.loose.length;
// Every animal that was met, the most often first. Names count as one whatever their capitals.
export function met(dives: Dive[], sightings: Sighting[] = []): Met[] {
  const found = new Map<string, Met>();
  for (const dive of [...dives].sort(byDate)) for (const name of dive.animals) {
    const key = name.toLowerCase();
    if (!found.has(key)) found.set(key, { name, dives: [], loose: [] });
    found.get(key)!.dives.push(dive);
  }
  for (const one of sightings) {
    const key = one.name.toLowerCase();
    if (!found.has(key)) found.set(key, { name: one.name, dives: [], loose: [] });
    found.get(key)!.loose.push(one);
  }
  return [...found.values()].sort((a, b) => times(b) - times(a) || a.name.localeCompare(b.name));
}

export function countBy(dives: Dive[], of: (dive: Dive) => string): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const dive of dives) { const key = of(dive); if (key) counts.set(key, (counts.get(key) || 0) + 1); }
  return [...counts];
}

// Everyone you dived with, each once: "Sam and Noor" are two people.
export const buddiesOf = (dives: Array<Pick<Dive, "buddy">>) => [...new Map(dives.flatMap((dive) => dive.buddy.split(/\s*(?:[,;&+]|\band\b)\s*/i)).filter(Boolean).map((name) => [name.toLowerCase(), name])).values()];

// Two copies of a list as one: of the same dive or group, the one changed last stays.
export function merge<T extends { id: string; changed: number }>(mine: T[], other: T[]): T[] {
  const all = new Map(mine.map((one) => [one.id, one]));
  for (const one of other) if (!all.has(one.id) || all.get(one.id)!.changed < one.changed) all.set(one.id, one);
  return [...all.values()];
}

export const titleOf = (dive: Dive) => dive.place || dive.school || dive.area || "Somewhere under water";
export const spellDate = (date: string, year = true) => new Date(`${date}T12:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}) });
// "24 and 25 Sept 2023", "28 Aug to 3 Sept 2026"
export function spellSpan(first: string, last: string) {
  if (first === last) return spellDate(first);
  if (first.slice(0, 7) !== last.slice(0, 7)) return `${spellDate(first, first.slice(0, 4) !== last.slice(0, 4))} to ${spellDate(last)}`;
  return `${Number(first.slice(8))} ${Date.parse(last) - Date.parse(first) > 86_400_000 ? "to" : "and"} ${spellDate(last)}`;
}
export const spellTime = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${Math.round(minutes % 60)} min` : ""}`);
// How many years ago today this dive was, or in this week. Null for any other day.
export function yearsAgo(date: string, now = today()): { years: number; exact: boolean } | null {
  const noon = (day: string) => Date.parse(`${day}T12:00:00Z`);
  for (const year of [0, -1, 1].map((by) => Number(now.slice(0, 4)) + by)) {
    const days = Math.abs(noon(`${year}${date.slice(4)}`) - noon(now)) / 864e5;
    const years = year - Number(date.slice(0, 4));
    if (days <= 3 && years > 0) return { years, exact: days === 0 };
  }
  return null;
}
export const today = () => { const now = new Date(); return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
