// The names you type yourself: places, schools, buddies. "curacao" and "Curaçao" are one name, and a typo is asked about instead of kept.
import { allSpots, spotOf } from "./atlas";
import type { Dive, Group } from "./dives";

const split = (text: string) => text.split(/\s*(?:[,;&+]|\band\b)\s*/i);

export type Named = "place" | "area" | "school" | "buddy" | "tank" | "weight" | "gear";
// Without capitals, accents and commas.
export const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

// The nicest way someone wrote it: with its accents and capitals, but not all in capitals.
const care = (name: string) => (name.normalize("NFD").match(/\p{M}/gu) || []).length * 3 + (name.match(/(^|[^\p{L}])\p{Lu}/gu) || []).length - (name.length > 3 && name === name.toUpperCase() && name !== name.toLowerCase() ? 9 : 0);
const nicest = (names: string[]) => names.reduce((best, name) => (care(name) > care(best) ? name : best));

// Every name you used before, once, the most used first.
export function knownNames(dives: Dive[], groups: Group[], key: Named): string[] {
  const seen = new Map<string, string[]>();
  const shared = key === "place" ? [] : groups.map((group) => group[key]);
  for (const name of [...dives.map((dive) => dive[key]), ...shared].flatMap((name) => (key === "buddy" ? split(name) : [name]))) { const id = plain(name); if (id) seen.set(id, [...(seen.get(id) || []), name.trim()]); }
  return [...seen.values()].sort((a, b) => b.length - a.length).map(nicest);
}

// What you typed, in the spelling you already have.
export const settle = (typed: string, known: string[]) => { const same = known.filter((name) => plain(name) === plain(typed)); return same.length ? nicest([...same, typed.trim()]) : typed.trim(); };

// How many letters are different, missing, extra or swapped.
function apart(a: string, b: string): number {
  let [older, old] = [[] as number[], Array.from({ length: b.length + 1 }, (_, index) => index)];
  for (let i = 1; i <= a.length; i++) {
    const now = [i];
    for (let j = 1; j <= b.length; j++) {
      now[j] = Math.min(old[j] + 1, now[j - 1] + 1, old[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) now[j] = Math.min(now[j], older[j - 2] + 1);
    }
    [older, old] = [old, now];
  }
  return old[b.length];
}
const room = (length: number) => (length < 4 ? 0 : length < 8 ? 1 : 2);
const alike = (a: string, b: string) => Math.abs(a.length - b.length) <= 2 && apart(a, b) <= room(Math.min(a.length, b.length));
// Names with a number differ on purpose: "Site 1" is not a typo of "Site 2".
const numbers = (text: string) => text.replace(/\D+/g, " ").trim();

// The name you probably meant, when there is none that is written like this.
export function meant(typed: string, known: string[]): string | undefined {
  const own = plain(typed);
  if (!own || known.some((name) => plain(name) === own)) return undefined;
  return known.filter((name) => numbers(name) === numbers(typed) && (alike(plain(name), own) || alike(plain(name.split(",")[0]), own))).sort((a, b) => apart(plain(a), own) - apart(plain(b), own))[0];
}

// What the menu shows while you type: names that have it in them, or else the one you probably meant.
export function offers(typed: string, known: string[], most = 5): { names: string[]; guess: boolean } {
  const own = plain(typed);
  if (!own || known.some((name) => plain(name) === own)) return { names: known.slice(0, most), guess: false };
  const starts = (name: string) => ` ${plain(name)}`.includes(` ${own}`);
  // What begins with it comes first: a country before the places in it.
  const first = (name: string) => plain(name).startsWith(own);
  const names = [...known.filter(first), ...known.filter((name) => starts(name) && !first(name)), ...known.filter((name) => !starts(name) && plain(name).includes(own))].slice(0, most);
  const guess = meant(typed, known);
  return names.length || !guess ? { names, guess: false } : { names: [guess], guess: true };
}

// Countries and dive areas the app knows by itself, for the first time you go somewhere.
export const world = [...new Set(allSpots.map(({ name, country }) => (name === country || name.includes(country) ? name : `${name}, ${country}`)))].sort();

// Dives that may belong together: within a week of each other, at the same place, with the same school or in the same country.
const DAYS = 7;
const daysApart = (a: string, b: string) => Math.abs(Date.parse(`${a}T12:00Z`) - Date.parse(`${b}T12:00Z`)) / 864e5;
export type Kin = { why: string; dive: Dive; days: number };
export function kinOf(dives: Dive[], draft: Pick<Dive, "date" | "place" | "area" | "school"> & { id?: string }): Kin[] {
  const same = (a: string, b: string) => Boolean(plain(a)) && plain(a) === plain(b);
  const country = spotOf(draft)?.country;
  return dives.flatMap((dive) => {
    const days = daysApart(dive.date, draft.date);
    if (dive.id === draft.id || !(days <= DAYS)) return [];
    const why = same(dive.place, draft.place) ? "the same place" : same(dive.school, draft.school) ? "the same school" : same(dive.area, draft.area) ? "the same area" : country && spotOf(dive)?.country === country ? "the same country" : "";
    return why ? [{ why, dive, days }] : [];
  }).sort((a, b) => a.days - b.days);
}
