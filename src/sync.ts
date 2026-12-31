// Decides what goes to the database and what comes from it. For everything in the log it
// compares three things: what this device has, what the database has, and what both had
// after the last sync. That last one tells a new dive from one that was deleted.
import { mergeCards, type Card } from "./cards";
import { cleanDive, cleanGroup } from "./dives";
import { cleanKind } from "./kinds";
import { cleanProfile } from "./settings";
import { cleanSighting } from "./sightings";

export type Of = "dive" | "group" | "animal" | "sighting" | "profile";
type Data = Record<string, unknown>;
export type Item = { kind: Of; id: string; data: Data };
export type Row = Item & { deleted: boolean };
export type Base = Record<string, string>;
export type Plan = { take: Item[]; drop: Item[]; send: Row[]; base: Base };

const cleaners: Record<Of, (raw: unknown) => object | null> = { dive: cleanDive, group: cleanGroup, animal: cleanKind, sighting: cleanSighting, profile: cleanProfile };
export const keyOf = ({ kind, id }: Pick<Item, "kind" | "id">) => `${kind}/${id}`;
// Null for something this version can't read: that is left alone.
export function tidyItem({ kind, id, data }: Item): Item | null {
  const clean = cleaners[kind]?.(data) as Data | null | undefined;
  return clean && (kind === "profile" || clean.id === id) ? { kind, id, data: clean } : null;
}

const sorted = (value: unknown): unknown => (Array.isArray(value) ? value.map(sorted) : value && typeof value === "object" ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, one]) => [key, sorted(one)])) : value);
// A short mark that changes when anything in the item does. The database keeps fields in another order, so they are sorted first.
export function markOf(item?: Item | null): string {
  if (!item) return "";
  let [a, b] = [0xdeadbeef, 0x41c6ce57];
  for (const letter of JSON.stringify(sorted(item.data))) {
    const code = letter.codePointAt(0)!;
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  return (a >>> 0).toString(36) + (b >>> 0).toString(36);
}
const changed = (item: Item) => Number(item.data.changed) || 0;

export function plan(local: Item[], before: Base, rows: Row[]): Plan {
  const mine = new Map(local.flatMap((one) => { const tidy = tidyItem(one); return tidy ? [[keyOf(one), tidy] as const] : []; }));
  const theirs = new Map(rows.map((row) => [keyOf(row), row]));
  const next: Plan = { take: [], drop: [], send: [], base: { ...before } };
  for (const key of new Set([...mine.keys(), ...theirs.keys(), ...Object.keys(before)])) {
    const here = mine.get(key);
    const row = theirs.get(key);
    // Missing there is not the same as deleted there: a deleted one leaves a mark behind.
    if (!row) { if (here) next.send.push({ ...here, deleted: false }); else delete next.base[key]; continue; }
    const there = row.deleted ? null : tidyItem(row);
    if (!row.deleted && !there) continue;
    const [H, T, B] = [markOf(here), markOf(there), before[key]];
    if (H === T) { next.base[key] = T; continue; }
    const movedHere = B === undefined ? Boolean(H) : H !== B;
    const movedThere = T !== B;
    // Your profile holds many small cards: changed on both sides, they go together.
    if (here && there && here.kind === "profile" && movedHere && movedThere) {
      const both = tidyItem({ ...here, data: { ...here.data, ...there.data, found: { ...(here.data.found as object), ...(there.data.found as object) }, cards: mergeCards(here.data.cards as Card[], there.data.cards as Card[]) } })!;
      next.take.push(both); next.send.push({ ...both, deleted: false }); next.base[key] = markOf(both);
      continue;
    }
    // Changed on both sides: a dive wins from its deletion, and otherwise the last change.
    const sending = movedHere && (!movedThere || !there || Boolean(here && changed(here) > changed(there)));
    if (sending) next.send.push(here ? { ...here, deleted: false } : { kind: row.kind, id: row.id, data: {}, deleted: true });
    else { if (there) next.take.push(there); else next.drop.push({ kind: row.kind, id: row.id, data: {} }); next.base[key] = T; }
  }
  return next;
}
