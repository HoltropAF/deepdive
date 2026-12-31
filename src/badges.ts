// Levels, badges and stamps: all worked out from the dives, so nothing extra is stored.
// None of them asks you to go deeper or stay longer than is safe.
import { familyOf } from "./families";
import { spotOf, type Spot } from "./atlas";
import type { Sighting } from "./sightings";
import { byDate, met, type Dive } from "./dives";

// Every dive is a point, and so is every kind of animal you met. These are the points for each buoy.
// The first six come quickly. After that every step is a lot bigger than the one before.
export const levels = [0, 5, 15, 25, 45, 75, 120, 200, 350, 600];
export function levelOf(points: number) {
  const at = levels.reduce((best, from, index) => (points >= from ? index : best), 0), next = levels[at + 1];
  return { at, left: next === undefined ? 0 : next - points, part: next === undefined ? 1 : (points - levels[at]) / (next - levels[at]) };
}

// The mark is an animal, or an icon when it is not about an animal.
export type Badge = { name: string; mark: string; how: string; got?: Dive; loose?: boolean };
type Rule = [name: string, mark: string, how: string, test: (dive: Dive, sofar: Dive[]) => boolean];

const saw = (...names: string[]) => (dive: Dive) => dive.animals.some((name) => names.includes(name.toLowerCase()));
const sawFamily = (family: string) => (dive: Dive) => dive.animals.some((name) => familyOf(name) === family);
const wreck = /wreck|\bship\b|shipwreck/i;
export const isWreck = (dive: Dive) => wreck.test(dive.place);

const rules: Rule[] = [
  ["First bubbles", "icon:bubbles", "Log your first dive", () => true],
  ["Found Nemo", "Clownfish", "Meet a clownfish or another anemonefish", sawFamily("Clownfish")],
  ["Turtle time", "Green turtle", "Meet a sea turtle", sawFamily("Sea turtles")],
  ["Shark!", "Reef shark", "Meet a shark", sawFamily("Sharks")],
  ["Eight arms", "Octopus", "Meet an octopus", saw("octopus", "blue-ringed octopus")],
  ["Wreck diver", "icon:wreck", "Dive at a shipwreck", isWreck],
  ["Puffed up", "Porcupinefish", "Meet a pufferfish and a porcupinefish", (_, sofar) => sofar.some(saw("pufferfish")) && sofar.some(saw("porcupinefish"))],
  ["Hide and seek", "Scorpionfish", "Spot a scorpionfish, a flounder or a seahorse", saw("scorpionfish", "flounder", "seahorse", "pygmy seahorse")],
  ["Tiny things", "Cleaner shrimp", "Meet a cleaner shrimp, an electric clam or a leaf sheep", saw("cleaner shrimp", "electric clam", "leaf sheep")],
  ["Slug hunter", "Nudibranch", "Meet a sea slug", saw("nudibranch", "sea bunny", "spanish dancer", "spanish shawl", "leaf sheep")],
  ["No guide", "icon:buddy", "Dive with a buddy, without a guide", (dive) => dive.led === "own"],
  ["Hello manta", "Manta ray", "Meet a manta ray", saw("manta ray")],
];

// Every badge, with the dive that earned it. An animal you met on a dive you no longer remember counts as well: then there is no dive to show.
export function badgesOf(dives: Dive[], sightings: Sighting[] = []): Badge[] {
  const list = [...dives].sort(byDate);
  const last = list.at(-1);
  const more = last && sightings.length ? { ...last, animals: [...last.animals, ...sightings.map((one) => one.name)] } : undefined;
  return rules.map(([name, mark, how, test]) => {
    const got = list.find((dive, index) => test(dive, list.slice(0, index + 1)));
    return { name, mark, how, got, loose: !got && more !== undefined && test(more, [...list.slice(0, -1), more]) };
  });
}

// Medals grow with what you do. Never with how deep or how long one dive was.
export const metals = ["Bronze", "Silver", "Gold", "Platinum", "Diamond"] as const;
type Trips = Map<string, string>;
type Count = (dives: Dive[], sightings: Sighting[], trips: Trips) => number;
const places = (of: (spot: Spot) => string): Count => (dives, _, trips) => new Set(dives.map((dive) => { const spot = spotOf(dive, trips.get(dive.group)); return spot && of(spot); }).filter(Boolean)).size;
const kindsOf = (test: (name: string) => boolean): Count => (dives, sightings) => met(dives, sightings).filter((one) => test(one.name)).length;
const goals: Array<[name: string, mark: string, unit: [one: string, more: string], steps: number[], count: Count]> = [
  ["Continents", "icon:globe", ["continent", "continents"], [1, 2, 3, 5, 7], places((spot) => spot.continent)],
  ["Countries", "icon:flag", ["country", "countries"], [1, 3, 6, 12, 25], places((spot) => spot.country)],
  ["Seas", "icon:wave", ["sea", "seas"], [1, 3, 5, 9, 14], places((spot) => spot.sea)],
  ["Dives", "icon:dive", ["dive", "dives"], [5, 25, 50, 100, 250], (dives) => dives.length],
  ["Hours under water", "icon:clock", ["hour", "hours"], [2, 10, 25, 50, 100], (dives) => Math.floor(dives.reduce((sum, dive) => sum + (dive.minutes || 0), 0) / 60)],
  ["Kinds of animals", "icon:wildlife", ["kind", "kinds"], [10, 25, 50, 75, 100], kindsOf(() => true)],
  ["Sharks and rays", "icon:fin", ["kind", "kinds"], [1, 3, 6, 10, 15], kindsOf((name) => ["Sharks", "Rays"].includes(familyOf(name) || ""))],
  ["Sea slugs", "icon:slug", ["kind", "kinds"], [1, 2, 3, 4, 5], kindsOf((name) => familyOf(name) === "Sea slugs")],
  ["Sea turtles", "icon:turtle", ["kind", "kinds"], [1, 2, 3, 5, 7], kindsOf((name) => familyOf(name) === "Sea turtles")],
  ["Night dives", "icon:moon", ["night dive", "night dives"], [1, 5, 10, 25, 50], (dives) => dives.filter((dive) => dive.night).length],
  ["Safety stops", "icon:pause", ["safety stop", "safety stops"], [5, 15, 30, 60, 100], (dives) => dives.filter((dive) => dive.stop).length],
];
export type Medal = { name: string; mark: string; count: number; steps: number[]; unit: [one: string, more: string]; at: number };
// `at` is the metal you have, or -1.
export const medalsOf = (dives: Dive[], sightings: Sighting[], trips: Trips): Medal[] => goals.map(([name, mark, unit, steps, count]) => { const now = count(dives, sightings, trips); return { name, mark, unit, steps, count: now, at: steps.filter((step) => now >= step).length - 1 }; });

// Everything you have earned, by name.
export const earned = (dives: Dive[], sightings: Sighting[], trips: Trips) => [...badgesOf(dives, sightings).filter((badge) => badge.got || badge.loose).map((badge) => badge.name), ...medalsOf(dives, sightings, trips).flatMap((medal) => metals.slice(0, medal.at + 1).map((metal) => `${metal} for ${medal.name.toLowerCase()}`))];

// What one dive brought you: its badges, and the highest metal of every medal that grew with it.
export function earnedOn(dives: Dive[], dive: Dive, sightings: Sighting[], trips: Trips): { badges: Badge[]; medals: Medal[] } {
  const list = [...dives].sort(byDate);
  const index = list.findIndex((one) => one.id === dive.id);
  const before = medalsOf(list.slice(0, index), sightings, trips);
  return { badges: badgesOf(dives).filter((badge) => badge.got?.id === dive.id), medals: medalsOf(list.slice(0, index + 1), sightings, trips).filter((medal, one) => medal.at > before[one].at) };
}

// What stands on a badge or medal you just earned.
export const markOf = (name: string) => rules.find(([badge]) => badge === name)?.[1] || goals.find(([goal]) => name.endsWith(` for ${goal.toLowerCase()}`))?.[1] || name;
