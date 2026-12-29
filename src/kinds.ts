// What you decide yourself about an animal the app does not know: its group, where it lives, or that it is another name for one you already have.
import type { Zone } from "./scenes/Reef";

export type Kind = { id: string; changed: number; is?: string; group?: string; zone?: Zone };
let own = new Map<string, Kind>();
export const setKinds = (list: Kind[]) => { own = new Map(list.map((one) => [one.id, one])); };
export const kindOf = (name: string) => own.get(name.trim().toLowerCase());
// "Nemo" is "Clownfish", once you said so.
export const realName = (name: string) => kindOf(name)?.is || name;
export const realNames = (names: string[]) => names.map(realName).filter((name, index, all) => all.findIndex((one) => one.toLowerCase() === name.toLowerCase()) === index);
export const alsoCalled = (name: string) => [...own.values()].filter((one) => one.is?.toLowerCase() === name.toLowerCase()).map((one) => one.id[0].toUpperCase() + one.id.slice(1));
export const ownGroups = () => [...own.values()].flatMap((one) => one.group || []);

const text = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 60) : "");
export function cleanKind(raw: unknown): Kind | null {
  if (!raw || typeof raw !== "object") return null;
  const from = raw as Record<string, unknown>;
  const id = text(from.id).toLowerCase();
  if (!id) return null;
  const kind: Kind = { id, changed: Number(from.changed) || 0 };
  if (text(from.is) && text(from.is).toLowerCase() !== id) kind.is = text(from.is);
  if (typeof from.group === "string") kind.group = text(from.group);
  if (from.zone === "open" || from.zone === "reef" || from.zone === "sand") kind.zone = from.zone;
  return kind;
}

// Gives an animal another name, or its own group and home. `there` is the animal that already has the new name: then the two become one.
export function change(kinds: Kind[], name: string, to: string, settings: Pick<Kind, "group" | "zone">, there: boolean, now: number): Kind[] {
  const [id, next] = [name.toLowerCase(), to.toLowerCase()];
  const rest = kinds.filter((one) => one.id !== id && (there || one.id !== next)).map((one) => (one.is?.toLowerCase() === id ? { ...one, is: to, changed: now } : one));
  if (!there) rest.push({ id: next, ...settings, changed: now });
  if (id !== next) rest.push({ id, is: to, changed: now });
  return rest;
}
