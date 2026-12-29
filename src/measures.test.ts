import { expect, test } from "vitest";
import { factsOf } from "./facts";
import { deepest, rangeOf, sizeOf } from "./measures";
import { knownAnimals } from "./wildlife";

const size = (name: string) => sizeOf(factsOf(name)!);
const range = (name: string) => rangeOf(factsOf(name)!.depth);
test("sizes in centimetres", () => {
  expect([size("Clownfish"), size("Leaf sheep"), size("Whale shark"), size("Porcupinefish"), size("Ostracod"), size("Reef shark")]).toEqual([11, 1, 1800, 91, 0.2, 160]);
  expect(size("Nudibranch")).toBeUndefined();
});
test("depths in metres", () => {
  expect([range("Clownfish"), range("Butterflyfish"), range("Sea star"), range("Nautilus")]).toEqual([{ from: 1, to: 15 }, { from: 0, to: 30 }, { from: 0, to: 6000 }, { from: 100, to: 600 }]);
  expect(range("Green turtle")).toBeUndefined();
  expect([deepest(range("Clownfish"), [18]), deepest(range("Clownfish"), [44.5]), deepest(range("Nautilus"), [])]).toEqual([40, 50, 600]);
});
test("every number in the facts is one that can be drawn", () => {
  for (const name of knownAnimals) {
    const facts = factsOf(name)!;
    if (/\d (mm|cm|m)\b/.test(facts.size) && !/^About/.test(facts.kind)) expect(sizeOf(facts), name).toBeGreaterThan(0);
    if (/\d m\b/.test(facts.depth)) expect(rangeOf(facts.depth)!.to, name).toBeGreaterThan(0);
  }
});
