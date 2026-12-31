// What you want to remember about a dive school, a buddy, a place or a piece of gear. Kept with your profile, so it syncs along.
import { plain } from "./names";

export type CardKind = "school" | "buddy" | "place" | "gear";
// `page` and `strip`: how that photo sits on their page and in the list.
// `photo`: the name of your own photo with a buddy, see photos.ts. `scene`: the place under water you chose for them, see scenery.ts.
// `passing`: someone you dived with once. `look`: which drawing a buddy or a school has.
export type Card = { kind: CardKind; name: string; changed: number; site?: string; contact?: string; note?: string; again?: true; passing?: boolean; look?: number; photo?: string; scene?: number; page?: Fit; strip?: Fit; about?: SiteAbout; gone?: true };
// What an AI wrote about a dive site, once you agreed.
const siteParts = ["kind", "depth", "level", "current", "season", "animals", "tip"] as const;
export type SiteAbout = Partial<Record<(typeof siteParts)[number], string>>;
export function cleanSiteAbout(raw: unknown): SiteAbout | undefined {
  const from = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const about = Object.fromEntries(siteParts.map((part) => [part, text(from[part], 200)]).filter(([, value]) => value)) as SiteAbout;
  return Object.keys(about).length ? about : undefined;
}
// Which part of your photo you see: from the left and the top in percent, and how close.
export type Fit = [x: number, y: number, zoom: number];
export const cardId = (kind: CardKind, name: string) => `${kind}/${plain(name)}`;
const idOf = (card: Card) => cardId(card.kind, card.name);

const text = (value: unknown, most: number) => (typeof value === "string" ? value.trim().slice(0, most) : "");
const fitOf = (raw: unknown): Fit | undefined => {
  if (!Array.isArray(raw) || raw.length !== 3 || !raw.every((one) => typeof one === "number" && Number.isFinite(one))) return undefined;
  const [x, y, zoom] = raw as Fit, part = (value: number) => Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;
  return [part(x), part(y), Math.round(Math.min(4, Math.max(1, zoom)) * 100) / 100];
};
export function cleanCard(raw: unknown): Card | null {
  if (!raw || typeof raw !== "object") return null;
  const from = raw as Record<string, unknown>;
  const kind = (["school", "buddy", "place", "gear"] as const).find((one) => one === from.kind), name = text(from.name, 120);
  if (!kind || !plain(name)) return null;
  const card: Card = { kind, name, changed: Number(from.changed) || 0 };
  if (from.gone === true) return { ...card, gone: true };
  const [site, contact, note, look] = [text(from.site, 200), text(from.contact, 120), text(from.note, 1000), Math.floor(Number(from.look))];
  const about = kind === "place" ? cleanSiteAbout(from.about) : undefined;
  return { ...card, ...(about && { about }), ...(site && { site }), ...(contact && { contact }), ...(note && { note }), ...(from.again === true && { again: true as const }), ...(typeof from.passing === "boolean" && { passing: from.passing }), ...(look > 0 && { look: look % 1000 }), ...(typeof from.photo === "string" && /^[\w-]{6,60}$/.test(from.photo) && { photo: from.photo }), ...(Number(from.scene) >= 1 && { scene: Math.floor(Number(from.scene)) % 1000 }), ...(fitOf(from.page) && { page: fitOf(from.page) }), ...(fitOf(from.strip) && { strip: fitOf(from.strip) }) };
}
// Two lists as one: of the same card, the one changed last stays. A card that is gone leaves a mark, so it does not come back.
export function mergeCards(...lists: Array<Card[] | undefined>): Card[] {
  const all = new Map<string, Card>();
  for (const card of lists.flatMap((list) => list || [])) { const id = idOf(card), other = all.get(id); if (!other || other.changed < card.changed) all.set(id, card); }
  return [...all.values()].sort((a, b) => (idOf(a) < idOf(b) ? -1 : 1));
}
export const cleanCards = (raw: unknown) => mergeCards((Array.isArray(raw) ? raw : []).slice(0, 500).map(cleanCard).filter((card) => card !== null));

// The people of a dive: "Sam and Noor" are two.
export const peopleOf = (buddy: string) => buddy.split(/\s*(?:[,;&+]|\band\b)\s*/i).map((name) => name.trim()).filter(Boolean);
// Sometimes you dive with someone you do not know, or with a whole group.
export const nobodies = ["Someone I don’t know", "A group"];
export const isGroup = (name: string) => /^(a |de |een )?(small |big |bigger )?(group|groep)$/i.test(name.trim());
export const isStranger = (name: string) => /^(someone|somebody|unknown|a stranger|iemand|onbekend)\b/i.test(name.trim());
export const isPassing = (name: string, card?: Card) => card?.passing ?? (isGroup(name) || isStranger(name));

// Only a real web address becomes a link.
export function linkOf(site = ""): string {
  try { const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(site) ? site : `https://${site}`); return /^https?:$/.test(url.protocol) && url.hostname.includes(".") ? url.href : ""; } catch { return ""; }
}
