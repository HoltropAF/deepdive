// What you found on a dive, for its page in the logbook.
import { byDate, type Dive, type Group } from "./dives";
import { factsOf, isSpecies } from "./facts";
import { realName } from "./kinds";
import { zoneOf, type Zone } from "./scenes/Reef";
import type { Sighting } from "./sightings";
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

// The few that fit in the picture, each at the height where it lives: first one of every zone, new ones first.
const places: Record<Zone, Array<[x: number, y: number, wide: number]>> = { open: [[33, 6, 27], [66, 9, 20]], reef: [[9, 53, 16], [67, 44, 19], [38, 56, 16]], sand: [[53, 78, 19], [27, 82, 16]] };
export function inPicture(found: Found[]) {
  const left = { open: [...places.open], reef: [...places.reef], sand: [...places.sand] };
  const list = found.filter((one) => !isLight(one.name) && pictureOf(realName(one.name))).sort((a, b) => Number(b.time === 1) - Number(a.time === 1));
  return list.flatMap((one) => { const spot = left[one.zone].shift(); return spot ? [{ name: one.name, x: spot[0], y: spot[1], wide: spot[2] }] : []; });
}
