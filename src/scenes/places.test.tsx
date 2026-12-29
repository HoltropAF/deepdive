import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { cleanDive, cleanGroup, type Dive } from "../dives";
import { backdropOf, highlight, placeOf } from "./places";

const dive = (place: string, more: Partial<Dive> = {}): Dive => ({ ...cleanDive({ id: place || "x", date: "2026-08-01", place })!, ...more });
const course = cleanGroup({ id: "c", name: "Course", kind: "course" })!;
const drawn = (one: Dive, group = undefined as typeof course | undefined) => renderToStaticMarkup(<svg>{backdropOf(one, group)}</svg>);

const dives: Array<[string, Dive, typeof course | undefined]> = [
  ["a wreck", dive("The old shipwreck"), undefined],
  ["the night", dive("Bay", { night: true }), undefined],
  ["a pier", dive("Town pier"), undefined],
  ["a wall", dive("North wall"), undefined],
  ["a coral garden", dive("Coral garden"), undefined],
  ["an arch", dive("The cave"), undefined],
  ["a rock", dive("Red rock"), undefined],
  ["garden eels", dive("Somewhere", { animals: ["Garden eel"] }), undefined],
  ["in from the shore", dive("House reef", { entry: "shore" }), undefined],
  ["a lesson with a buoy", dive("", { skills: ["Surface marker buoy"] }), course],
  ["a lesson at the surface", dive("", { skills: ["Compass at the surface"] }), course],
  ["a lesson with a compass", dive("", { skills: ["Compass under water"] }), course],
  ["any other lesson", dive("", { skills: ["Buddy check"] }), course],
];
test.each(dives)("%s has a drawing without holes in it", (_, one, group) => {
  const found = drawn(one, group);
  expect(found.length).toBeGreaterThan(5000);
  expect(found).not.toMatch(/NaN|undefined|Infinity/);
});
test("all of them are different places", () => {
  expect(new Set(dives.map(([, one, group]) => drawn(one, group))).size).toBe(dives.length);
});
test("a dive keeps its place", () => {
  for (const id of ["a", "b", "c", "d", "e"]) expect(drawn(dive("Reef", { id }))).toBe(drawn(dive("Reef", { id })));
});
test("only a night with ostracods has lights", () => {
  expect(drawn(dive("Bay", { night: true, animals: ["Ostracod"] }))).toContain('class="light"');
  expect(drawn(dive("Bay", { night: true }))).not.toContain('class="light"');
});
test("a wreck comes before the night, and is what a trip is remembered for", () => {
  const wreck = dive("Big wreck, the bay", { night: true });
  expect(placeOf([wreck])).toBe("wreck");
  expect(highlight([dive("Reef"), wreck])).toBe("Big wreck");
});
