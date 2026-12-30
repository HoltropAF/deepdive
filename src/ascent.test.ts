import { expect, test } from "vitest";
import { cleanStops, spellStop, stopsMade, wayUp } from "./ascent";
import { lineOf } from "./components/Water";
import { cleanDive, type Dive } from "./dives";

const dive = (more = {}) => cleanDive({ id: "a", date: "2026-01-01", made: 1, depth: 38, ...more }) as Dive;
test("a dive from before keeps its one stop", () => {
  expect(dive({ stop: true })).not.toHaveProperty("stops");
  expect(stopsMade(dive({ stop: true }))).toEqual([{ depth: 5, minutes: undefined }]);
  expect(stopsMade(dive())).toEqual([]);
});
test("more stops, the deepest first, and nonsense is left out", () => {
  const two = dive({ stop: true, stops: [{ depth: "5", minutes: "3" }, { depth: "18,5", minutes: 1 }, { depth: "x" }, null, {}] });
  expect(stopsMade(two)).toEqual([{ depth: 18.5, minutes: 1 }, { depth: 5, minutes: 3 }]);
  expect(stopsMade(two).map(spellStop)).toEqual(["18.5 m, 1 min", "5 m, 3 min"]);
  expect(cleanStops("nothing")).toEqual([]);
  expect(dive({ stop: false, stops: [{ depth: 5 }] })).not.toHaveProperty("stop");
});
test("every stop is a flat step in the line, and it ends at the surface", () => {
  const curves = wayUp([140, 50], [280, 6], [30, 14]);
  expect(curves.filter(([, y1, , y2, , y]) => y1 === y2 && y2 === y).map((one) => one[5])).toEqual([30, 14]);
  expect(curves.at(-1)!.slice(4)).toEqual([280, 6]);
  const across = curves.map((one) => one[4]);
  expect([...across].sort((a, b) => a - b)).toEqual(across);
});
test("the shared picture has them too, but no stop deeper than the dive", () => {
  const steps = (one: Dive) => lineOf(one, () => 1).curves.length;
  expect(steps(dive({ stop: true, stops: [{ depth: 19 }, { depth: 9 }, { depth: 5 }] })) - steps(dive({ stop: true }))).toBe(4);
  expect(steps(dive({ depth: 4, stop: true }))).toBe(steps(dive({ depth: 4 })));
});
