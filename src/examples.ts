import { cleanDive, cleanGroup, type Dive } from "./dives";

// Invented dives, to look around with. They are never part of a backup.
const list = [
  { date: "2026-08-21", time: "09:40", place: "White Rock", group: "example-thailand", depth: 17.4, minutes: 58, weather: "sunny", waves: "low", current: "light", sight: "high", stop: true, temp: 28, vis: 25, airIn: 200, airOut: 60, feel: "great", animals: ["Green turtle", "Butterflyfish", "Barracuda", "Moray eel"], note: "The turtle stayed with us for ten minutes, as if we belonged there." },
  { date: "2026-08-20", time: "14:10", place: "Japanese Gardens", group: "example-thailand", depth: 15.2, minutes: 62, weather: "sunny", waves: "medium", current: "light", sight: "high", stop: true, temp: 28, vis: 30, airIn: 205, airOut: 55, feel: "great", animals: ["Green turtle", "Anthias", "Parrotfish", "Pufferfish"], note: "A pufferfish looked at me longer than I looked at it." },
  { date: "2026-08-19", time: "10:00", place: "Twins", group: "example-thailand", depth: 12.8, minutes: 55, weather: "partly", waves: "low", current: "none", sight: "high", temp: 28, vis: 20, feel: "good", animals: ["Anthias", "Trumpetfish", "Butterflyfish"], note: "" },
  { date: "2025-10-04", time: "11:15", place: "Abu Dabbab", group: "example-egypt", depth: 14, minutes: 51, weather: "sunny", waves: "low", current: "none", sight: "average", stop: true, temp: 27, vis: 18, feel: "great", animals: ["Green turtle", "Clownfish", "Leaf sheep", "Anthias"], note: "Found the leaf sheep on a blade of green, smaller than my fingernail." },
  { date: "2025-10-03", time: "09:00", place: "Elphinstone, the shallow part", group: "example-egypt", depth: 18, minutes: 44, weather: "windy", waves: "medium", current: "medium", sight: "high", stop: true, temp: 27, vis: 25, feel: "good", animals: ["Anthias", "Clownfish", "Reef shark"], note: "" },
  { date: "2025-10-02", time: "13:30", place: "House reef", group: "example-egypt", depth: 9.5, minutes: 63, weather: "sunny", waves: "none", current: "none", sight: "average", temp: 28, vis: 15, feel: "good", animals: ["Clownfish", "Pufferfish", "Lionfish"], note: "" },
  { date: "2024-06-15", time: "10:30", place: "Dreischor", area: "Netherlands", depth: 8.2, minutes: 38, weather: "cloudy", waves: "low", current: "none", sight: "low", entry: "shore", temp: 15, vis: 3, buddy: "Sam", feel: "okay", animals: ["Lobster", "Crab", "Jellyfish"], note: "Cold hands, big lobster." },
];

export const exampleGroups = [
  { id: "example-course", name: "Open Water", kind: "course", course: "open", passed: "2024-05-12", area: "Netherlands", school: "Zeeland Divers" },
  { id: "example-thailand", name: "Koh Tao", kind: "trip", area: "Thailand", entry: "boat", suit: "3 mm", tank: "Aluminium, 11 l", weight: "4 kg", buddy: "Sam" },
  { id: "example-egypt", name: "Red Sea week", kind: "trip", area: "Egypt", entry: "boat", suit: "5 mm", tank: "Steel, 12 l", weight: "5 kg", buddy: "Noor" },
].map((group) => ({ ...cleanGroup({ ...group, changed: 1 })!, example: true as const }));

export const exampleDives = (): Dive[] => list.map((dive, index) => ({ ...cleanDive({ ...dive, id: `example-${index}`, changed: 1 })!, example: true as const }));
