// What you usually have with you, in warm, cool and cold water. What you set yourself comes first, and the rest comes from your dives.
// Only a temperature you filled in says which water it was: nothing is guessed. The other dives are together in "any".
import type { Dive } from "./dives";
import { plain } from "./names";

export type Water = "warm" | "cool" | "cold" | "any";
export type Kit = { suit: string; weight: string; tank: string; gear: string };
export type Kits = Partial<Record<Water, Partial<Kit>>>;
export const parts = ["suit", "weight", "tank", "gear"] as const;
export const waters: Array<[water: Water, name: string, about: string]> = [["warm", "Warm water", "24 °C and up"], ["cool", "Cool water", "16 to 23 °C"], ["cold", "Cold water", "below 16 °C"], ["any", "Usual gear", "in any water"]];

export function cleanKits(raw: unknown): Kits {
  const from = (raw && typeof raw === "object" ? raw : {}) as Record<string, Record<string, unknown> | undefined>;
  return Object.fromEntries(waters.flatMap(([water]) => {
    const kit = Object.fromEntries(parts.flatMap((part) => { const value = from[water]?.[part]; return typeof value === "string" && value.trim() ? [[part, value.trim().slice(0, part === "gear" ? 400 : 60)]] : []; }));
    return Object.keys(kit).length ? [[water, kit]] : [];
  }));
}

export const waterOf = (dive: { temp?: number }): Water => (dive.temp === undefined ? "any" : dive.temp >= 24 ? "warm" : dive.temp >= 16 ? "cool" : "cold");

export const piecesOf = (gear: string) => gear.split(/\s*[,;&+]\s*|\s+and\s+/i).map((piece) => piece.trim()).filter(Boolean);
const kilos = (weight: string) => weight.match(/\d+(?:[.,]\d+)?\s*(?:kg|kilo)/i)?.[0].replace(/kilo$/i, "kg") || "";
// How often each is there, the most first.
const tally = (list: string[]) => [...list.filter(Boolean).reduce((all, one) => all.set(one, (all.get(one) || 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]);
// The dives come newest first, so of two that were used as often the latest one counts.
const most = (list: string[]) => tally(list)[0]?.[0] || "";
// Used in more than half of the dives that say something about it.
const mostly = (list: string[]) => { const said = tally(list); return said[0] && said[0][1] * 2 > list.filter(Boolean).length ? said[0][0] : ""; };
const feltOf = (weight: string) => weight.match(/(?:(?:a (?:bit|little)|slightly|much|far) )?(?:too )?(?:light|heavy)|just right|(?:was )?(?:good|perfect)/i)?.[0].toLowerCase();

export type Used = { value: string; dives: Array<{ dive: Dive; felt?: string }> };
export function kitOf(water: Water, dives: Dive[], kits?: Kits) {
  const here = dives.filter((dive) => waterOf(dive) === water), own = kits?.[water] || {};
  const packed = here.filter((dive) => dive.gear).map((dive) => piecesOf(dive.gear));
  const named = (key: string) => packed.flat().find((piece) => plain(piece) === key)!;
  const gear = tally(packed.flat().map(plain)).filter(([, many]) => many * 2 >= packed.length).map(([key]) => named(key)).join(", ");
  const lists = { suit: here.map((dive) => dive.suit), weight: here.map((dive) => kilos(dive.weight)), tank: here.map((dive) => dive.tank) };
  const amounts = lists.weight.filter(Boolean).map((one) => parseFloat(one.replace(",", "."))), [low, high] = [Math.min(...amounts), Math.max(...amounts)];
  // What it says on the card, where weights can be a range, and what goes into a new dive, where they can not.
  const found: Kit = { suit: most(lists.suit), weight: amounts.length && low !== high ? `${low} to ${high} kg` : most(lists.weight), tank: most(lists.tank), gear };
  const fill = { suit: mostly(lists.suit), weight: mostly(lists.weight), tank: mostly(lists.tank), gear, ...own } as Kit;
  // Everything you used, with its dives. Weights go from light to heavy, the rest by how often.
  const used = (part: keyof Kit): Used[] => {
    const values = (dive: Dive) => (part === "gear" ? piecesOf(dive.gear).map(plain) : [part === "weight" ? kilos(dive.weight) : dive[part]]);
    const all = tally(here.flatMap(values)).map(([value]) => ({ value: part === "gear" ? named(value) : value, dives: here.filter((dive) => values(dive).includes(value)).map((dive) => ({ dive, felt: part === "weight" ? feltOf(dive.weight) : undefined })) }));
    return part === "weight" ? all.sort((a, b) => parseFloat(a.value.replace(",", ".")) - parseFloat(b.value.replace(",", "."))) : all;
  };
  const temps = here.flatMap((dive) => (dive.temp === undefined ? [] : [Math.round(dive.temp)]));
  return { dives: here, found, fill, kit: { ...found, ...own } as Kit, used, temps: temps.length ? [Math.min(...temps), Math.max(...temps)] as const : undefined };
}
export const isEmpty = (kit: Kit) => parts.every((part) => !kit[part]);
