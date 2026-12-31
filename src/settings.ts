import { cleanExtras, type Extra } from "./training";
import { cleanFound, type FoundSpots } from "./atlas";
import { cleanTrips, type Trip } from "./trip";
import { cleanCards, type Card } from "./cards";
import { cleanKits, type Kits } from "./kits";
import { cleanBirthday } from "./seasons";
import { read } from "./storage";

export type Profile = { name: string; level: string; before: number; birthday?: string; secrets?: string[]; tries?: number; cards?: Card[]; agency?: "ssi" | "both"; numbers?: { padi?: string; ssi?: string }; trips?: Trip[]; hopes?: string[]; kits?: Kits; found?: FoundSpots; extras?: Extra[] }; // PADI unless it says something else
export const cleanProfile = (raw: unknown): Profile => {
  const from = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const words = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 60) : "");
  const birthday = cleanBirthday(from.birthday);
  const secrets = [...new Set((Array.isArray(from.secrets) ? from.secrets : []).filter((one) => typeof one === "string" && /^[a-z]{2,20}$/.test(one)))].sort().slice(0, 40) as string[];
  // What you wrote about schools, buddies, places and gear.
  const cards = cleanCards(from.cards);
  const kits = cleanKits(from.kits);
  // When and where you go diving next, and the animals you hope for.
  const trips = cleanTrips(from.trips);
  // Places you looked up on the map.
  const found = cleanFound(from.found);
  const extras = cleanExtras(from.extras);
  const hopes = [...new Set((Array.isArray(from.hopes) ? from.hopes : []).map(words).filter(Boolean))].slice(0, 100);
  // Your diver number, one for each agency.
  const numbers = Object.fromEntries((["padi", "ssi"] as const).map((key) => [key, words((from.numbers as Record<string, unknown> | undefined)?.[key])]).filter(([, value]) => value)) as NonNullable<Profile["numbers"]>;
  // How often a badge went away with a dive you deleted.
  const tries = Math.min(999, Math.max(0, Math.round(Number(from.tries)) || 0));
  return { name: words(from.name), level: words(from.level), before: Math.min(99999, Math.max(0, Math.round(Number(from.before)) || 0)), ...(birthday && { birthday }), ...(secrets.length && { secrets }), ...(tries && { tries }), ...((from.agency === "ssi" || from.agency === "both") && { agency: from.agency }), ...(trips.length > 0 && { trips }), ...(Object.keys(found).length > 0 && { found }), ...(extras.length > 0 && { extras }), ...(Object.keys(kits).length > 0 && { kits }), ...(hopes.length > 0 && { hopes }), ...(Object.keys(numbers).length > 0 && { numbers }), ...(cards.length && { cards }) };
};

// What the log form asks for. The place and the date are always there; the rest is up to you.
export const fields = [
  ["depth", "Depth"], ["minutes", "Time under water"], ["entry", "How you went in"], ["night", "Night dive"], ["weather", "Weather"], ["waves", "Waves"], ["current", "Current"], ["swell", "Swell"],
  ["animals", "Animals"], ["sight", "Visibility"], ["stop", "Safety stop"], ["feel", "How it was"], ["note", "Note"], ["buddy", "Buddy"], ["led", "With or without a guide"], ["gear", "Gear and weights"], ["air", "Tank pressure"],
  ["time", "Start time"], ["temp", "Water temperature"], ["vis", "Visibility in metres"],
] as const;
export type Field = (typeof fields)[number][0];
export const firstFields: Field[] = ["depth", "minutes", "entry", "night", "weather", "waves", "current", "animals", "sight", "stop", "feel", "note", "buddy", "led", "gear", "air"];

export type ThemeChoice = "light" | "dark" | "auto";
export type Accent = "reef" | "ocean" | "coral" | "kelp" | "dusk" | "solarized";
// Each accent with its dark shade: the dot in Settings and the bar of the browser.
export const accents: Array<[Accent, string, string]> = [
  ["reef", "Reef", "#0f3f4c"], ["ocean", "Ocean", "#163a63"], ["coral", "Coral", "#6b2a22"],
  ["kelp", "Kelp", "#17402d"], ["dusk", "Dusk", "#35265f"], ["solarized", "Solarized", "#073642"],
];

const prefersDark = () => window.matchMedia("(prefers-color-scheme: dark)");
export function applyLook() {
  const theme = read<ThemeChoice>("dd-theme", "dark");
  const accent = accents.find(([id]) => id === read("dd-accent", "reef")) || accents[0];
  const dark = theme === "dark" || (theme === "auto" && prefersDark().matches);
  const root = document.documentElement;
  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.accent = accent[0];
  root.dataset.motion = read("dd-motion", true) ? "on" : "off";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? (accent[0] === "solarized" ? "#002b36" : "#0a1417") : accent[2]);
}
export const followDevice = () => prefersDark().addEventListener("change", applyLook);
export const moves = () => read("dd-motion", true) && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
