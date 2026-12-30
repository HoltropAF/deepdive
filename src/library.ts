// The shelves of the Library: everything you named in your dives, with the dives it belongs to.
import { spotOf } from "./atlas";
import { cardId, isPassing, peopleOf, type Card, type CardKind } from "./cards";
import { countBy, met, type Dive } from "./dives";
import { piecesOf } from "./kits";
import { plain, settle } from "./names";
import { isLight, pictureOf } from "./wildlife";

export type Shelved = { kind: CardKind; name: string; dives: Dive[]; card?: Card; sort: string; where: string; passing: boolean };
const gearWords = { suit: "Suits", tank: "Tanks", weight: "Weights", gear: "Other gear" } as const;
const namesIn: Record<CardKind, (dive: Dive) => Array<[name: string, sort: string]>> = {
  school: (dive) => [[dive.school, ""]],
  buddy: (dive) => peopleOf(dive.buddy).map((name) => [name, ""]),
  place: (dive) => [[dive.place, ""]],
  gear: (dive) => (Object.keys(gearWords) as Array<keyof typeof gearWords>).flatMap((key): Array<[string, string]> => (key === "gear" ? piecesOf(dive.gear) : [dive[key] === "none" ? "" : dive[key]]).map((name) => [name, gearWords[key]])),
};
const countryOf = (dive: Dive) => spotOf(dive)?.country || dive.area.split(",").pop()!.trim();

// The dives come newest first.
export function shelf(kind: CardKind, dives: Dive[], cards: Card[]): Shelved[] {
  const all = new Map<string, Shelved>();
  for (const dive of dives) for (const [name, sort] of namesIn[kind](dive)) {
    const id = cardId(kind, name);
    if (!plain(name)) continue;
    const known = all.get(id);
    if (known) { known.name = settle(name, [known.name]); if (!known.dives.includes(dive)) known.dives.push(dive); }
    else all.set(id, { kind, name: name.trim(), dives: [dive], sort, where: "", passing: false });
  }
  for (const card of cards) if (card.kind === kind && !card.gone) {
    const id = cardId(kind, card.name), known = all.get(id);
    if (known) known.card = card; else all.set(id, { kind, name: card.name, dives: [], card, sort: "", where: "", passing: false });
  }
  return [...all.values()].map((one) => ({ ...one, where: countBy(one.dives, countryOf).sort((a, b) => b[1] - a[1])[0]?.[0] || "", passing: kind === "buddy" && isPassing(one.name, one.card) }));
}

export type Order = "often" | "new" | "name";
export type Wanted = { where?: string; sort?: string; extra?: string };
const extras: Record<string, (one: Shelved) => boolean> = { "Dive with them again": (one) => one.card?.again === true, "With a note": (one) => Boolean(one.card?.note), "Not dived yet": (one) => !one.dives.length };
const answers = { where: (one: Shelved) => [...new Set(one.dives.map(countryOf).filter(Boolean))], sort: (one: Shelved) => [one.sort].filter(Boolean), extra: (one: Shelved) => Object.keys(extras).filter((name) => extras[name](one)) };
export type Question = keyof typeof answers;
export const questions: Record<Question, string> = { where: "Where", sort: "What it is", extra: "Your own notes" };
export const fitsIn = (one: Shelved, wanted: Wanted, except?: Question) => (Object.keys(answers) as Question[]).every((key) => key === except || !wanted[key] || answers[key](one).includes(wanted[key]!));
// How many there are of every answer, with the other questions as you left them.
export function choicesOf(list: Shelved[], key: Question, wanted: Wanted): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const one of list) for (const value of answers[key](one)) counts.set(value, (counts.get(value) || 0) + Number(fitsIn(one, wanted, key)));
  return [...counts].sort((a, b) => a[0].localeCompare(b[0]));
}
export function find(list: Shelved[], query: string, wanted: Wanted, order: Order): Shelved[] {
  const words = plain(query);
  const last = (one: Shelved) => one.dives[0]?.date || "";
  return list.filter((one) => fitsIn(one, wanted) && plain([one.name, ...one.dives.flatMap((dive) => [dive.area]), one.card?.note, one.card?.contact].join(" ")).includes(words))
    .sort((a, b) => (order === "name" ? 0 : order === "new" ? last(b).localeCompare(last(a)) : b.dives.length - a.dives.length) || a.name.localeCompare(b.name));
}
export const animalsWith = (dives: Dive[]) => met(dives).map((one) => one.name);
// The animals you met most on these dives, for in a drawing.
export const friendsOf = (dives: Dive[], many: number) => met(dives).filter(({ name }) => pictureOf(name) && !isLight(name)).sort((a, b) => b.dives.length - a.dives.length).slice(0, many).map(({ name }) => name);
export const countriesOf = (dives: Dive[]) => countBy(dives, countryOf).filter(([name]) => name).sort((a, b) => b[1] - a[1]).map(([name]) => name);
