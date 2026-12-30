// What you found on a dive, for its page in the logbook.
import { byDate, type Dive, type Group } from "./dives";
import { factsOf, isSpecies, states } from "./facts";
import { realName } from "./kinds";
import { zoneOf, type Zone } from "./scenes/Reef";
import type { Sighting } from "./sightings";
import { activeOf } from "./spots";
import { isLight, pictureOf } from "./wildlife";

export type Found = { name: string; latin?: string; species: boolean; zone: Zone; time?: number };
const nth = ["th", "st", "nd", "rd"];
export const spellNth = (time: number) => `${time}${nth[Math.floor(time / 10) % 10 === 1 ? 0 : time % 10] || "th"} time`;

// How often you had met each animal by the end of this dive. An animal you once saw without
// knowing when has no number: nobody can say whether this was the first time.
export function foundOn(dives: Dive[], dive: Dive, sightings: Sighting[], groups: Group[]): Found[] {
  const same = (one: string, other: string) => realName(one).toLowerCase() === realName(other).toLowerCase();
  const list = [...dives].sort(byDate), until = list.slice(0, list.findIndex((one) => one.id === dive.id) + 1);
  const over = (group: string) => { const its = dives.filter((one) => one.group === group); return its.length > 0 && its.every((one) => until.includes(one)); };
  return dive.animals.map((name) => {
    const loose = sightings.filter((one) => same(one.name, name) && (!one.group || one.group !== dive.group));
    const facts = factsOf(realName(name));
    const unsure = loose.some((one) => !groups.some((group) => group.id === one.group) || !dives.some((other) => other.group === one.group));
    return { name, latin: facts?.latin, species: Boolean(facts && isSpecies(facts)), zone: zoneOf(name), time: unsure ? undefined : until.filter((one) => one.animals.some((other) => same(other, name))).length + loose.filter((one) => over(one.group)).length };
  });
}

// The length in centimetres that this kind can reach, from the words on its card: "about 36 cm, up to 60 cm" is 60.
export const reach = (name: string) => {
  const [, many, unit] = [...(factsOf(realName(name))?.size || "").matchAll(/([\d.]+)\s(mm|cm|m)\b/g)].at(-1) || [];
  return many ? Number(many) * { mm: 0.1, cm: 1, m: 100 }[unit as "mm" | "cm" | "m"] : undefined;
};

export type Highlight = Found & { why: string };
const risk = ["VU", "EN", "CR"];
// The six to remember of a dive, each there for its own reason. With six or fewer, everyone is in it.
export function highlights(found: Found[], many = 6): Highlight[] {
  const left = [...found], picked: Highlight[] = [];
  const state = (one: Found) => factsOf(realName(one.name))?.state || "", danger = (one: Found) => risk.indexOf(state(one)), size = (one: Found) => (one.species && reach(one.name)) || 0, met = (one: Found) => one.time ?? 0;
  const why = (one: Found) => (one.time === 1 ? "First time" : danger(one) >= 0 ? states[state(one) as keyof typeof states] : one.time ? spellNth(one.time) : "");
  // Takes the best of who is left, if anyone fits.
  const pick = (fits: (one: Found) => boolean, score: (one: Found) => number, told: string | ((one: Found) => string)) => {
    const best = left.filter(fits).sort((a, b) => score(b) - score(a))[0];
    if (!best || picked.length >= many) return;
    left.splice(left.indexOf(best), 1);
    picked.push({ ...best, why: typeof told === "string" ? told : told(best) });
  };
  pick((one) => one.time === 1, danger, "First time");
  pick((one) => danger(one) >= 0, danger, (one) => states[state(one) as keyof typeof states]);
  // These only say something when there is a choice. A card about a whole group, like crabs, has no size of its own.
  if (found.length > 3) {
    const least = Math.min(...found.filter((one) => met(one) > 1).map(met)), most = Math.max(...found.map(met));
    if (least < most) pick((one) => met(one) === least, danger, (one) => `Rare for you, ${spellNth(one.time!)}`);
    pick((one) => size(one) > 0 && size(one) === Math.max(...found.map(size)), size, "Biggest");
    pick((one) => size(one) > 0 && size(one) === Math.min(...found.map(size).filter(Boolean)), size, "Smallest");
    if (most > 2) pick((one) => met(one) === most, danger, (one) => `Old friend, ${spellNth(one.time!)}`);
    pick((one) => activeOf(one.name) === "night", danger, "Nocturnal");
  }
  // Is there room left? New ones, then threatened ones, then who you rarely meet.
  while (left.length && picked.length < many) pick(() => true, (one) => (one.time === 1 ? 1000 : 0) + (danger(one) + 1) * 100 - met(one), why);
  return picked;
}

// The few that fit in the picture, each at the height where it lives: first one of every zone, new ones first.
const places: Record<Zone, Array<[x: number, y: number, wide: number]>> = { open: [[33, 6, 27], [66, 9, 20]], reef: [[9, 53, 16], [67, 44, 19], [38, 56, 16]], sand: [[53, 78, 19], [27, 82, 16]] };
export function inPicture(found: Found[]) {
  const left = { open: [...places.open], reef: [...places.reef], sand: [...places.sand] };
  const list = found.filter((one) => !isLight(one.name) && pictureOf(realName(one.name))).sort((a, b) => Number(b.time === 1) - Number(a.time === 1));
  return list.flatMap((one) => { const spot = left[one.zone].shift(); return spot ? [{ name: one.name, x: spot[0], y: spot[1], wide: spot[2] }] : []; });
}
