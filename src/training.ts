// Courses, their modules and refreshers, of PADI or SSI. Looked up in December 2026 at both. A school offers what it can and
// the rules change now and then, so all of this is a suggestion: anything else can be typed.
import type { IconName } from "./components/Icon";
import type { Dive, Group } from "./dives";

export type Agency = "padi" | "ssi";
export type Course = { id: string; name: string; icon: IconName; about: string; to?: number; dives?: number; modules?: number; fixed?: string[] };
const other: Course = { id: "other", name: "Another course", icon: "course", about: "Anything that is not in this list" };
const lists: Record<Agency, { courses: Course[]; modules: string[] }> = {
  padi: {
    courses: [
      { id: "try", name: "Discover Scuba Diving", icon: "found", about: "A first taste. Not a certificate yet", to: 12, dives: 1 },
      { id: "scuba", name: "Scuba Diver", icon: "course", about: "The first half of Open Water, two dives", to: 12, dives: 2 },
      { id: "open", name: "Open Water Diver", icon: "course", about: "The first full certificate, four dives", to: 18, dives: 4 },
      { id: "adventure", name: "Adventure Diver", icon: "course", about: "Three modules of your choice", modules: 3 },
      { id: "advanced", name: "Advanced Open Water", icon: "course", about: "Five modules: deep, navigation, and three of your choice", to: 30, modules: 5, fixed: ["Deep", "Underwater navigation"] },
      { id: "specialty", name: "Specialty", icon: "star", about: "One subject, like wrecks, nitrox or photos" },
      { id: "rescue", name: "Rescue Diver", icon: "heart", about: "Helping others, with a first aid course next to it" },
      { id: "master", name: "Master Scuba Diver", icon: "star", about: "Rescue Diver, five specialties and 50 dives" },
      { id: "divemaster", name: "Divemaster", icon: "guide", about: "The first professional level, with 60 dives at the end" },
      { id: "refresher", name: "ReActivate", icon: "again", about: "Getting back into it after a break" },
      other,
    ],
    modules: [
      "Deep", "Underwater navigation", "Peak performance buoyancy", "Night", "Wreck", "Drift", "Boat", "Fish identification", "Underwater naturalist", "Underwater imaging",
      "Enriched air (nitrox)", "Search and recovery", "Surface marker buoy", "Dry suit", "Sidemount", "Self-reliant", "Underwater scooter", "Altitude", "Cavern", "Ice", "Full face mask", "Rebreather",
      "Shark conservation", "Dive against debris", "Adaptive support",
    ],
  },
  ssi: {
    courses: [
      { id: "try", name: "Try dive", icon: "found", about: "A first taste. Not a certificate yet", to: 12, dives: 1 },
      { id: "scuba", name: "Scuba Diver", icon: "course", about: "The first half of Open Water, two dives", to: 12, dives: 2 },
      { id: "open", name: "Open Water Diver", icon: "course", about: "The first full certificate, four dives", to: 18, dives: 4 },
      { id: "advanced", name: "Advanced Open Water Diver", icon: "course", about: "Five dives: deep, navigation, and three of your choice. Before October 2025 it was Advanced Adventurer", to: 30, modules: 5, fixed: ["Deep Diving", "Navigation"] },
      { id: "specialty", name: "Specialty", icon: "star", about: "One subject, like wrecks, nitrox or marine ecology" },
      { id: "rescue", name: "Diver Stress & Rescue", icon: "heart", about: "Seeing trouble early, and helping others" },
      { id: "specialist", name: "Advanced Specialty Diver", icon: "star", about: "Four specialties and 24 dives" },
      { id: "master", name: "Master Diver", icon: "star", about: "50 dives and five specialties, with Deep Diving and Stress & Rescue" },
      { id: "guide", name: "Dive Guide", icon: "guide", about: "Leading certified divers, with 50 dives at the end" },
      { id: "divemaster", name: "Divemaster", icon: "guide", about: "The next professional level, with 60 dives at the end" },
      { id: "refresher", name: "Scuba Skills Update", icon: "again", about: "Getting back into it after a break" },
      other,
    ],
    modules: [
      "Deep Diving", "Navigation", "Perfect Buoyancy", "Night & Limited Visibility", "Wreck Diving", "Boat Diving", "Waves, Tides & Currents", "Fish Identification", "Marine Ecology", "Photo & Video",
      "Enriched Air Nitrox", "Search & Recovery", "Dry Suit Diving", "Sidemount Diving", "DPV Diving", "Altitude Diving", "Full Face Mask Diving", "Coral Identification",
      "Shark Ecology", "Manta & Ray Ecology", "Sea Turtle Ecology", "Equipment Techniques", "Science of Diving",
    ],
  },
};
export const courseIds = [...new Set(Object.values(lists).flatMap((one) => one.courses.map(({ id }) => id)))];
export const REFRESHER = "Refresher";

// One at a time, from Settings. A course you already logged keeps the one it was made with.
let now: Agency = "padi";
export const setAgency = (next?: Agency) => { now = next || "padi"; };
export const agencyNow = () => now;
export const coursesNow = (agency = now) => lists[agency].courses.filter((one) => one.id !== "refresher");
export const refresherNow = (agency = now) => lists[agency].courses.find((one) => one.id === "refresher")!;
export const modulesNow = (agency = now) => lists[agency].modules;
const byId = (id: string, agency = now) => lists[agency].courses.find((one) => one.id === id);
export const trainedName = (name: string) => (name === REFRESHER ? byId("refresher")!.name : name);

// What a course is called says what it is, for the ones you made before there was a list.
const guesses: Array<[RegExp, string]> = [
  [/re-?activate|refresh|brush.?up|skills update|scuba review|opfris/i, "refresher"], [/discover|\btry\b|introduct|proefduik/i, "try"], [/advanced spec/i, "specialist"], [/advanced/i, "advanced"], [/adventure/i, "adventure"], [/open water|\bowd?\b/i, "open"],
  [/rescue/i, "rescue"], [/master (scuba )?diver/i, "master"], [/dive ?master/i, "divemaster"], [/dive ?guide/i, "guide"], [/scuba diver/i, "scuba"], [/special|nitrox|enriched|wreck|deep|side ?mount|dry ?suit|navigat|night|buoyancy|photo/i, "specialty"],
];
export const courseOf = (group: Pick<Group, "name" | "course" | "agency">): Course => { const id = group.course || guesses.find(([word]) => word.test(group.name))?.[1] || "other"; return byId(id, group.agency) || byId(id) || other; };

// What you trained on a dive. A refresher in the middle of a trip often only stands in the note.
export const trainedOn = (dive: Pick<Dive, "module" | "note">) => (dive.module === "none" ? "" : dive.module || (/\bre-?activate\b|\brefresher\b|opfriscursus/i.test(dive.note) ? REFRESHER : ""));

export type Stop = { key: string; name: string; course: Course; date?: string; done: boolean; group?: Group; dives: Dive[]; modules: Array<{ name: string; dive: Dive }>; to?: number; gap?: string };
// Deep and Deep Diving are one module, whoever gave the course.
const core = (name: string) => (/^deep\b/i.test(name) ? "deep" : /navigation/i.test(name) ? "navigation" : name.trim().toLowerCase());
export const sameModule = (one: string, other: string) => core(one) === core(other);
export function modulesOf(dives: Dive[]) {
  const found: Stop["modules"] = [];
  for (const dive of dives) { const name = trainedOn(dive); if (name && name !== REFRESHER && !found.some((one) => sameModule(one.name, name))) found.push({ name, dive }); }
  return found;
}
export const limitOf = (group: Group) => group.limit ?? courseOf(group).to;
export function isDone(group: Group, dives: Dive[]) {
  const course = courseOf(group);
  return Boolean(group.passed || (course.id === "refresher" && dives.length) || (course.dives && dives.length >= course.dives) || (course.modules && modulesOf(dives).length >= course.modules));
}

const monthsBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 2_629_746_000);
// After half a year without a dive or a refresher, one is worth a thought.
export const isRusty = (last: string | undefined, today: string) => Boolean(last && monthsBetween(last, today) >= 6);

// How long you had not dived before a day, when that was more than a month.
export function gapBefore(dives: Dive[], date: string) {
  const last = dives.map((one) => one.date).filter((one) => one < date).sort().at(-1);
  if (!last) return undefined;
  const months = monthsBetween(last, date);
  return months < 2 ? undefined : months < 23 ? `${months} months` : `${Math.round(months / 12)} years`;
}

function everything(dives: Dive[], groups: Group[]): Stop[] {
  const oldest = [...dives].sort((a, b) => a.date.localeCompare(b.date) || a.made - b.made);
  const mine = groups.filter((group) => group.kind === "course").map((group): Stop => {
    const its = oldest.filter((dive) => dive.group === group.id), course = courseOf(group), date = group.passed || its.at(-1)?.date;
    return { key: group.id, name: group.name, course, date, done: isDone(group, its), group, dives: its, modules: modulesOf(its), to: limitOf(group), gap: course.id === "refresher" && date ? gapBefore(oldest, its[0]?.date || date) : undefined };
  });
  // Refreshers and modules on a dive that is not in a course of its own.
  const loose = oldest.filter((dive) => trainedOn(dive) && !groups.some((group) => group.id === dive.group && group.kind === "course")).map((dive): Stop => {
    const name = trainedOn(dive), again = name === REFRESHER;
    return { key: dive.id, name: trainedName(name), course: byId(again ? "refresher" : "specialty")!, date: dive.date, done: true, dives: [dive], modules: [], gap: again ? gapBefore(oldest, dive.date) : undefined };
  });
  return [...mine, ...loose].sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));
}

// The courses you did, the first at the top. What has no date yet comes last.
export const stopsOf = (dives: Dive[], groups: Group[]) => everything(dives, groups).filter((one) => one.course.id !== "refresher");
// A refresher is not a step further: it brings you back after a break. The newest first.
export const refreshersOf = (dives: Dive[], groups: Group[]) => everything(dives, groups).filter((one) => one.course.id === "refresher").reverse();

// What could come after this. Nothing while a course is still going.
export function nextOf(stops: Stop[], dives: number): { course: Course; why: string } | undefined {
  if (stops.some((one) => one.group && !one.done)) return undefined;
  const past = (...ids: string[]) => stops.some((one) => ids.includes(one.course.id) && one.done);
  // For SSI, rescue is one of the specialties.
  const special = stops.filter((one) => one.group && one.done && (one.course.id === "specialty" || (now === "ssi" && one.course.id === "rescue"))).length;
  const pro = ["master", "guide", "divemaster"];
  if (!past("open", "adventure", "advanced", "rescue", ...pro)) return { course: byId("open")!, why: "Your first full certificate" };
  if (!past("advanced", "rescue", ...pro)) return { course: byId("advanced")!, why: "Deep, navigation, and three of your choice" };
  if (!past("rescue", ...pro)) return { course: byId("rescue")!, why: "Or a specialty, like wrecks or photos" };
  if (!past("master")) return { course: byId("master")!, why: `${Math.min(special, 5)} of 5 specialties, ${Math.min(dives, 50)} of 50 dives` };
  return { course: byId("specialty")!, why: "There is always something left to learn" };
}
// The deepest you may go with what you have.
export const mayGo = (stops: Stop[]) => Math.max(0, ...stops.filter((one) => one.done && one.course.id !== "try").map((one) => one.to || 0));
