import { expect, test } from "vitest";
import { knownAnimals } from "../wildlife";
import { gather, homes, layOut, zoneOf } from "./Reef";

test("every animal with a home of its own is one the app knows", () => {
  for (const name of [...homes.open, ...homes.sand]) expect(knownAnimals).toContain(name);
  expect(homes.open.filter((name) => homes.sand.includes(name))).toEqual([]);
});
test("animals the app does not know live on the reef", () => {
  expect(zoneOf("Frogfish")).toBe("reef");
  expect(zoneOf("green turtle")).toBe("open");
  expect(["Hammerhead", "Nurse shark", "Electric ray", "Devil ray", "Angel shark"].map(zoneOf)).toEqual(["open", "reef", "sand", "open", "sand"]);
});
test("everyone gets a spot, and nobody shares it", () => {
  for (const many of [1, 2, 4, knownAnimals.length]) {
    const spots = layOut(knownAnimals.slice(0, many).map((name) => ({ name, dives: 1 }))).parts.flatMap((part) => part.animals.map(({ x, y }) => `${x} ${y}`));
    expect(new Set(spots).size).toBe(many);
  }
});
test("the open water has the most room", () => {
  const { parts } = layOut([{ name: "Dolphin", dives: 1 }, { name: "Clownfish", dives: 1 }]);
  expect(parts[1].top - parts[0].top).toBeGreaterThan(parts[2].top - parts[1].top + 100);
});
test("the parts are below each other, also when one is empty", () => {
  const { parts, high } = layOut([{ name: "Crab", dives: 1 }]);
  expect(parts[0].top).toBeLessThan(parts[1].top);
  expect(parts[1].top).toBeLessThan(parts[2].top);
  expect(parts[2].animals[0].y).toBeLessThan(high);
});
test("a family shares a spot, but only with who lives in the same part", () => {
  const list = ["Whale shark", "Clownfish", "Reef shark", "Hammerhead", "Clark's anemonefish", "Octopus"].map((name) => ({ name, dives: 1 }));
  expect(gather(list).map(({ name, members }) => [name, members?.join()])).toEqual([["Sharks", "Whale shark,Hammerhead"], ["Clownfish", "Clownfish,Clark's anemonefish"], ["Reef shark", undefined], ["Octopus", undefined]]);
  expect(gather(knownAnimals.map((name) => ({ name, dives: 0 }))).flatMap((one) => one.members || [one.name]).sort()).toEqual([...knownAnimals].sort());
});
