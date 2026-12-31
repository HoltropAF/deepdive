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

// Yours is PADI, SSI or both, from Settings. Each keeps its own courses. With both, PADI comes first.
let now: Agency = "padi", both = false;
export const setAgency = (next?: Agency | "both") => { both = next === "both"; now = next === "ssi" ? "ssi" : "padi"; };
// Courses and modules you added yourself, with what they are about.
export type Extra = { name: string; about?: string; agency?: Agency; course?: true; to?: number };
let extras: Extra[] = [];
export const setExtras = (next: Extra[] = []) => { extras = next; };
export const extrasNow = (agency: Agency) => extras.filter((one) => !one.agency || one.agency === agency);
export function cleanExtras(raw: unknown): Extra[] {
  const words = (value: unknown, most: number) => (typeof value === "string" ? value.trim().slice(0, most) : "");
  const list = (Array.isArray(raw) ? raw : []).flatMap((one): Extra[] => {
    const name = words(one?.name, 80), about = words(one?.about, 160), to = Number(one?.to);
    return name ? [{ name, ...(about && { about }), ...((one.agency === "padi" || one.agency === "ssi") && { agency: one.agency }), ...(one.course === true && { course: true as const }), ...(to > 0 && to <= 200 && { to: Math.round(to) }) }] : [];
  });
  return list.filter((one, index) => list.findIndex((other) => other.name.toLowerCase() === one.name.toLowerCase() && other.agency === one.agency) === index).slice(0, 200);
}
export const agenciesNow = (): Agency[] => (both ? ["padi", "ssi"] : [now]);
export const names: Record<Agency, string> = { padi: "PADI", ssi: "SSI" };
export const agencyNow = () => now;
export const coursesNow = (agency = now) => lists[agency].courses.filter((one) => one.id !== "refresher");
export const refresherNow = (agency = now) => lists[agency].courses.find((one) => one.id === "refresher")!;
export const modulesNow = (agency?: Agency) => (agency ? [agency] : agenciesNow()).flatMap((one) => [...lists[one].modules, ...extrasNow(one).filter((extra) => !extra.course).map((extra) => extra.name)]).filter((name, index, all) => all.findIndex((other) => sameModule(other, name)) === index);
const byId = (id: string, agency = now) => lists[agency].courses.find((one) => one.id === id);

// What a course is called says what it is, for the ones you made before there was a list.
const guesses: Array<[RegExp, string]> = [
  [/re-?activate|refresh|brush.?up|skills update|scuba review|opfris/i, "refresher"], [/discover|\btry\b|introduct|proefduik/i, "try"], [/advanced spec/i, "specialist"], [/advanced/i, "advanced"], [/adventure/i, "adventure"], [/open water|\bowd?\b/i, "open"],
  [/rescue/i, "rescue"], [/master (scuba )?diver/i, "master"], [/dive ?master/i, "divemaster"], [/dive ?guide/i, "guide"], [/scuba diver/i, "scuba"], [/special|nitrox|enriched|wreck|deep|side ?mount|dry ?suit|navigat|night|buoyancy|photo/i, "specialty"],
];
// Whose course it is. The ones from before there was a choice are PADI, unless the name says SSI.
export const agencyOf = (group: Pick<Group, "name" | "agency">): Agency => group.agency || (/\bssi\b|adventurer/i.test(group.name) ? "ssi" : "padi");
export const courseOf = (group: Pick<Group, "name" | "course" | "agency">): Course => byId(group.course || guesses.find(([word]) => word.test(group.name))?.[1] || "other", agencyOf(group)) || other;

// What you trained on a dive. A refresher in the middle of a trip often only stands in the note.
export const isRefresher = (name: string) => guesses[0][0].test(name);
export const trainedOn = (dive: Pick<Dive, "module" | "note">) => (dive.module === "none" ? "" : dive.module || (/\bre-?activated?\b/i.test(dive.note) ? "ReActivate" : /\brefresher\b|\bskills update\b|opfriscursus/i.test(dive.note) ? "Refresher" : ""));

export type Stop = { key: string; name: string; course: Course; date?: string; done: boolean; group?: Group; dives: Dive[]; modules: Array<{ name: string; dive: Dive }>; to?: number; gap?: string };
// Deep and Deep Diving are one module, whoever gave the course.
const core = (name: string) => (/^deep\b/i.test(name) ? "deep" : /navigation/i.test(name) ? "navigation" : name.trim().toLowerCase());
export const sameModule = (one: string, other: string) => core(one) === core(other);
export function modulesOf(dives: Dive[]) {
  const found: Stop["modules"] = [];
  for (const dive of dives) { const name = trainedOn(dive); if (name && !isRefresher(name) && !found.some((one) => sameModule(one.name, name))) found.push({ name, dive }); }
  return found;
}
export const limitOf = (group: Group) => group.limit ?? courseOf(group).to;
export function isDone(group: Group, dives: Dive[]) {
  const course = courseOf(group);
  return Boolean(group.passed || (course.id === "refresher" && dives.length) || (course.dives && dives.length >= course.dives) || (course.modules && modulesOf(dives).length >= course.modules));
}

const monthsBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 2_629_746_000);
// How fresh you are on a day. There is no rule for this: a certificate stays valid. Half a year and a year are what schools
// often go by, so it is advice and nothing more.
export const FRESH = { good: 6, long: 12 };
export function freshness(last: string, day: string) {
  const days = Math.max(0, Math.round((Date.parse(day) - Date.parse(last)) / 86_400_000)), months = days / 30.44;
  const [count, unit] = days < 61 ? [days, "day"] : months < 24 ? [Math.round(months), "month"] : [Math.floor(months / 12), "year"];
  return { count, unit: count === 1 ? unit : `${unit}s`, months, level: months < FRESH.good ? ("fresh" as const) : months < FRESH.long ? ("rusty" as const) : ("long" as const) };
}
// The day it has been this many months. The last day of a short month when there is no such day.
export function monthsLater(date: string, months: number) {
  const [year, month, day] = date.split("-").map(Number), end = new Date(Date.UTC(year, month + months, 0)).getUTCDate();
  return new Date(Date.UTC(year, month - 1 + months, Math.min(day, end))).toISOString().slice(0, 10);
}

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
    const name = trainedOn(dive), again = isRefresher(name);
    return { key: dive.id, name, course: byId(again ? "refresher" : "specialty")!, date: dive.date, done: true, dives: [dive], modules: [], gap: again ? gapBefore(oldest, dive.date) : undefined };
  });
  return [...mine, ...loose].sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));
}

// The courses you did, the first at the top. What has no date yet comes last.
export const stopsOf = (dives: Dive[], groups: Group[], agency = now) => everything(dives, groups).filter((one) => one.course.id !== "refresher" && (one.group ? agencyOf(one.group) === agency : knows(agency, one.name)));
// A module outside a course belongs to whoever has it in the list, and one you made up belongs to both.
const knows = (agency: Agency, name: string) => { const has = (one: Agency) => lists[one].modules.some((module) => sameModule(module, name)); return has(agency) || !(["padi", "ssi"] as const).some(has); };
// A refresher is not a step further: it brings you back after a break. The newest first.
export const refreshersOf = (dives: Dive[], groups: Group[]) => everything(dives, groups).filter((one) => one.course.id === "refresher").reverse();

// The whole way, from the first certificate to the first professional level.
const ladder: Record<Agency, string[]> = { padi: ["open", "advanced", "rescue", "master", "divemaster"], ssi: ["open", "advanced", "rescue", "specialist", "master", "guide", "divemaster"] };
export type Ahead = { course: Course; why: string };
// What you don't have yet, with how far you are. Who has a higher level also has the ones below it, only SSI gives rescue
// without Advanced. Open Water and Advanced of the other agency count as a start, because schools take those too.
export function aheadOf(stops: Stop[], elsewhere: Stop[], dives: number, agency = now): { next?: Ahead; later: Ahead[] } {
  const steps = ladder[agency], has = (one: Stop) => one.done && one.group;
  const top = Math.max(-1, ...stops.filter(has).map((one) => steps.indexOf(agency === "ssi" && one.course.id === "rescue" ? "open" : one.course.id)), ...elsewhere.filter((one) => has(one) && ["open", "advanced"].includes(one.course.id)).map((one) => steps.indexOf(one.course.id)));
  // For SSI, rescue is one of the specialties.
  const special = stops.filter((one) => has(one) && (one.course.id === "specialty" || (agency === "ssi" && one.course.id === "rescue"))).length;
  const count = (most: number, needs: number) => `${needs ? `${Math.min(special, needs)} of ${needs} specialties, ` : ""}${Math.min(dives, most)} of ${most} dives`;
  const why: Record<string, string> = { specialist: count(24, 4), master: count(50, 5), guide: count(50, 0), divemaster: count(60, 0) };
  const list = steps.slice(top + 1).filter((id) => !stops.some((one) => one.course.id === id)).map((id) => { const course = byId(id, agency)!; return { course, why: why[id] || course.about }; });
  // While a course is going on, that is what comes next.
  return stops.some((one) => one.group && !one.done) ? { later: list } : { next: list[0], later: list.slice(1) };
}
// The highest certificate you have, for the card you show.
const ranks = ["scuba", "open", "adventure", "advanced", "rescue", "specialist", "master", "guide", "divemaster"];
export const higher = (a: Stop, b: Stop) => ranks.indexOf(b.course.id) - ranks.indexOf(a.course.id);
export const bestOf = (dives: Dive[], groups: Group[], agency: Agency) => stopsOf(dives, groups, agency).filter((one) => one.done && one.group && ranks.includes(one.course.id)).sort(higher)[0];
// The deepest you may go with what you have.
export const mayGo = (stops: Stop[]) => Math.max(0, ...stops.filter((one) => one.done && one.course.id !== "try").map((one) => one.to || 0));
