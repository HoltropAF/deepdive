// Where you go diving next, and when. Only a place and the days: the dives come later, once you make them. And what your own
// dives can say about it.
import { spotOf } from "./atlas";
import type { Dive } from "./dives";
import { familyOf } from "./families";
import { plates } from "./plates";
import { knownAnimals } from "./wildlife";

// `group` is the trip in your logs, from the first dive you made there.
export type Trip = { id: string; date: string; until: string; area: string; group?: string };
const isDay = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value) && !Number.isNaN(Date.parse(value));
export function cleanTrips(raw: unknown): Trip[] {
  const words = (value: unknown, most: number) => (typeof value === "string" ? value.trim().slice(0, most) : "");
  return (Array.isArray(raw) ? raw : []).flatMap((one) => (one && isDay(one.date) && words(one.id, 80) ? [{ id: words(one.id, 80), date: one.date as string, until: isDay(one.until) && one.until > one.date ? (one.until as string) : "", area: words(one.area, 120), ...(words(one.group, 80) ? { group: words(one.group, 80) } : {}) }] : []))
    .sort((a, b) => a.date.localeCompare(b.date)).slice(-20);
}
export const lastDay = (trip: Trip) => trip.until || trip.date;
export const placeOf = (trip: Trip) => trip.area.split(",")[0];
// The ones that are not over yet, the first one first.
export const ahead = (trips: Trip[] = [], today: string) => trips.filter((trip) => lastDay(trip) >= today);
export const tripOn = (trips: Trip[] = [], day: string) => trips.find((trip) => trip.date <= day && lastDay(trip) >= day);
// Home from a trip in the last two weeks, and nothing logged about it yet.
export const justBack = (trips: Trip[] = [], today: string, dives: Dive[]) => [...trips].reverse().find((trip) => lastDay(trip) < today && Date.parse(today) - Date.parse(lastDay(trip)) <= 14 * 86_400_000 && !dives.some((dive) => dive.date >= trip.date && dive.date <= lastDay(trip)));
// What to say about it in a few words.
export function sayTrip(trip: Trip, today: string) {
  const place = placeOf(trip);
  if (trip.date > today) { const { count, unit } = countdown(today, trip.date); return `${count} ${unit} until ${place || "you go diving"}`; }
  const day = Math.round((Date.parse(today) - Date.parse(trip.date)) / 86_400_000) + 1, all = Math.round((Date.parse(lastDay(trip)) - Date.parse(trip.date)) / 86_400_000) + 1;
  return all > 1 ? `${place || "Diving"}, day ${day} of ${all}` : `${place || "Diving"} today`;
}

// Days first, then weeks, then months.
export function countdown(from: string, to: string) {
  const days = Math.max(0, Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000));
  const [count, unit] = days < 21 ? [days, "day"] : days < 92 ? [Math.round(days / 7), "week"] : [Math.round(days / 30.44), "month"];
  return { count, unit: count === 1 ? unit : `${unit}s` };
}

// Who lives where you are going. The areas are boxes on the map and a country is one point in it, so there is some room
// around it. Someone who isn't in the list can still swim by.
const ROOM = 2.5;
export function livesAt(area: string): string[] {
  const spot = spotOf({ place: "", area });
  if (!spot) return [];
  return knownAnimals.filter((name) => plates.get(name.toLowerCase())?.range.some(([west, south, east, north]) => spot.lon >= west - ROOM && spot.lon <= east + ROOM && spot.lat >= south - ROOM && spot.lat <= north + ROOM));
}

// A few to look out for: what you hope for first, then one of every family, so it is not only turtles.
export function pickOf(names: string[], hopes: string[], many = 12) {
  const seen = new Set<string>(), mine = names.filter((name) => hopes.includes(name)), rest = names.filter((name) => !hopes.includes(name));
  mine.forEach((name) => seen.add(familyOf(name) || name));
  const first = rest.filter((name) => { const family = familyOf(name) || name; if (seen.has(family)) return false; seen.add(family); return true; });
  return [...mine, ...first, ...rest.filter((name) => !first.includes(name))].slice(0, Math.max(many, mine.length));
}

// What you had on last time, for every suit you wore. The dives come newest first.
export function weightsOf(dives: Dive[]) {
  const found = new Map<string, { suit: string; weight: string; dive: Dive }>();
  for (const dive of dives) { const suit = dive.suit === "none" ? "" : dive.suit; if (/\d/.test(dive.weight) && !found.has(suit.toLowerCase())) found.set(suit.toLowerCase(), { suit, weight: dive.weight, dive }); }
  return [...found.values()];
}
