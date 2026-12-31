// What you decide yourself about an animal the app does not know: its group, where it lives, or that it is another name for one you already have.
import type { Zone } from "./scenes/Reef";
import { cleanSvg } from "./svg";

// What an AI wrote about it and you agreed to, with maybe a drawing. All of it is text, and none of it was looked up by the app.
export type About = { name: string } & Partial<Record<(typeof parts)[number], string>>;
const parts = ["latin", "dutch", "sort", "where", "size", "depth", "state", "fact", "eats", "spot", "when", "like", "phylum", "class", "order", "family", "svg"] as const;
export type Kind = { id: string; changed: number; is?: string; group?: string; zone?: Zone; ai?: About };
let own = new Map<string, Kind>();
export const setKinds = (list: Kind[]) => { own = new Map(list.map((one) => [one.id, one])); };
export const kindOf = (name: string) => own.get(name.trim().toLowerCase());
// "Nemo" is "Clownfish", once you said so.
export const realName = (name: string) => kindOf(name)?.is || name;
export const realNames = (names: string[]) => names.map(realName).filter((name, index, all) => all.findIndex((one) => one.toLowerCase() === name.toLowerCase()) === index);
export const alsoCalled = (name: string) => [...own.values()].filter((one) => one.is?.toLowerCase() === name.toLowerCase()).map((one) => one.id[0].toUpperCase() + one.id.slice(1));
export const aboutOwn = (name: string) => kindOf(name)?.ai;
// Your own animals that have a card, also the ones you haven't met.
export const ownAnimals = () => [...own.values()].flatMap((one) => (one.ai && !one.is ? one.ai.name : []));
export const ownGroups = () => [...own.values()].flatMap((one) => one.group || []);

const text = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 60) : "");
export function cleanAbout(raw: unknown): About | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const from = raw as Record<string, unknown>, name = text(from.name);
  if (!name) return undefined;
  const about: About = { name };
  for (const part of parts) {
    const value = part === "svg" ? cleanSvg(from.svg) : typeof from[part] === "string" ? (from[part] as string).trim().replace(/\s+/g, " ").slice(0, 300) : "";
    if (value && (part !== "state" || /^(LC|NT|VU|EN|CR|DD|NE)$/.test(value))) about[part] = value;
  }
  return about;
}
export function cleanKind(raw: unknown): Kind | null {
  if (!raw || typeof raw !== "object") return null;
  const from = raw as Record<string, unknown>;
  const id = text(from.id).toLowerCase();
  if (!id) return null;
  const kind: Kind = { id, changed: Number(from.changed) || 0 };
  if (text(from.is) && text(from.is).toLowerCase() !== id) kind.is = text(from.is);
  if (typeof from.group === "string") kind.group = text(from.group);
  if (from.zone === "open" || from.zone === "reef" || from.zone === "sand") kind.zone = from.zone;
  const ai = cleanAbout(from.ai);
  if (ai) kind.ai = ai;
  return kind;
}

// Gives an animal another name, or its own group and home. `there` is the animal that already has the new name: then the two become one.
export function change(kinds: Kind[], name: string, to: string, settings: Pick<Kind, "group" | "zone">, there: boolean, now: number): Kind[] {
  const [id, next] = [name.toLowerCase(), to.toLowerCase()];
  const rest = kinds.filter((one) => one.id !== id && (there || one.id !== next)).map((one) => (one.is?.toLowerCase() === id ? { ...one, is: to, changed: now } : one));
  const ai = kinds.find((one) => one.id === id)?.ai;
  if (!there) rest.push({ id: next, ...settings, ...(ai && { ai: { ...ai, name: to } }), changed: now });
  if (id !== next) rest.push({ id, is: to, changed: now });
  return rest;
}
