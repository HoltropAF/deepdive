// How the choices about a dive are called and drawn.
import type { IconName } from "../components/Icon";
import { choices, titleOf, type Choice, type Dive, type Group } from "../dives";

type Look = [label: string, icon: IconName];
const water: Look[] = [["none", "water0"], ["low", "water1"], ["medium", "water2"], ["big", "water3"]];
const moving: Look[] = [["none", "water0"], ["light", "water1"], ["medium", "water2"], ["strong", "water3"]];
const looks: Record<Exclude<Choice, "feel">, Look[]> = {
  entry: [["shore", "shore"], ["boat", "boat"], ["jetty", "jetty"], ["liveaboard", "liveaboard"], ["lake", "lake"], ["pool", "pool"], ["other", "other"]],
  weather: [["sunny", "sun"], ["partly", "partly"], ["cloudy", "cloudy"], ["rain", "rain"], ["windy", "windy"]],
  waves: water, current: moving, swell: moving,
  sight: [["high", "high"], ["average", "average"], ["low", "low"]],
  led: [["with a guide", "school"], ["without a guide", "buddy"]],
};
export const names = { entry: "How did you go in?", weather: "Weather", waves: "Waves", current: "Current", swell: "Swell", sight: "Visibility", led: "Guide" } as const;
export type Drawn = keyof typeof names;
export const optionsOf = (field: Drawn) => choices[field].map((value, index) => ({ value: value as string, label: looks[field][index][0], icon: looks[field][index][1] }));
export const lookOf = (field: Drawn, value: string) => optionsOf(field).find((option) => option.value === value);

export const feelings: Record<string, string> = { great: "great", good: "good", okay: "okay", bad: "not good" };
export const suits = ["none", "shorty", "3 mm", "5 mm", "7 mm", "semi-dry", "dry"];
export const knownSkills = ["Hand signals", "Setting up your gear", "Buddy check", "Weight check", "Controlled descent", "Descent without a line", "Clearing your mask", "Taking your mask off", "Finding your regulator", "Snorkel and regulator swap", "Hovering", "Air checks", "Turning point", "Safety stop", "Cramp relief", "Surface marker buoy", "Dropping weights", "Compass at the surface", "Compass under water", "Towing a tired diver", "Gear off and on", "Weights off and on", "Emergency ascent", "Planning a dive"];

export const nameInGroup = (dive: Dive, group: Group, index: number) => dive.place || (group.kind === "course" ? dive.module || `Course dive ${index + 1}` : titleOf(dive));
export const gearOf = (dive: Pick<Dive, "suit" | "tank" | "weight" | "gear">) => [dive.suit && (dive.suit === "none" ? "no suit" : dive.suit), dive.tank, dive.weight, dive.gear].filter(Boolean).join(", ");
// The first time without a guide is worth a mark, when there were dives with one before it. The dives come newest first.
export function firstAlone(dives: Dive[], dive: Dive) {
  const oldest = [...dives].reverse();
  return dive.led === "own" && oldest.find((one) => one.led === "own")?.id === dive.id && oldest[0].id !== dive.id;
}
