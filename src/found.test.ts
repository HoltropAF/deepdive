import { expect, test } from "vitest";
import { cleanDive, cleanGroup, type Dive, type Group } from "./dives";
import { foundOn, highlights, inPicture, reach, spellNth, type Found } from "./found";
import { sighting } from "./sightings";

const dive = (id: string, date: string, animals: string[], group = "") => cleanDive({ id, date, animals, group, made: 1, changed: 1 }) as Dive;
const group = (id: string) => cleanGroup({ id, name: id, kind: "trip", changed: 1 }) as Group;
const dives = [dive("c", "2026-03-01", ["Octopus", "Clownfish"]), dive("a", "2026-01-01", ["Octopus"], "g"), dive("b", "2026-02-01", ["Octopus", "Clownfish", "My own fish"])];

test("counts up to this dive, not after it", () => {
  const times = (id: string) => foundOn(dives, dives.find((one) => one.id === id)!, [], []).map((one) => one.time);
  expect(times("a")).toEqual([1]);
  expect(times("b")).toEqual([2, 1, 1]);
  expect(times("c")).toEqual([3, 2]);
});
test("knows the scientific name, and nothing about an animal of your own", () => {
  const [octopus, , own] = foundOn(dives, dives[2], [], []);
  expect(octopus).toMatchObject({ latin: "Octopus cyanea", species: true });
  expect(own.latin).toBeUndefined();
});
test("an animal seen earlier on a trip counts, and one seen at an unknown moment gets no number", () => {
  expect(foundOn(dives, dives[2], [sighting("Clownfish", "g", 1)], [group("g")])[1].time).toBe(2);
  expect(foundOn(dives, dives[2], [sighting("Clownfish", "", 1)], [])[1].time).toBeUndefined();
});
test("spells the times", () => expect([2, 3, 4, 11, 12, 21, 22, 111].map(spellNth)).toEqual(["2nd time", "3rd time", "4th time", "11th time", "12th time", "21st time", "22nd time", "111th time"]));
test("the picture never gets full, and shows who is new first", () => {
  const all = ["Clownfish", "Parrotfish", "Octopus", "Butterflyfish", "Anthias", "Green turtle", "Stingray", "Ostracod", "My own fish"].map((name) => ({ ...foundOn([], dive("x", "2026-01-01", [name]), [], [])[0], time: name === "Anthias" ? 1 : 2 }));
  const shown = inPicture(all);
  expect(shown.length).toBeLessThanOrEqual(7);
  expect(shown[0].name).toBe("Anthias");
  expect(shown.map((one) => one.name)).not.toContain("Ostracod");
});

const known = (name: string, time?: number): Found => ({ ...foundOn([], dive("x", "2026-01-01", [name]), [], [])[0], time });
test("reads how big a kind gets", () => {
  expect(reach("Clownfish")).toBe(11);
  expect(reach("Stingray")).toBe(150);
  expect(reach("My own fish")).toBeUndefined();
});
test("six highlights, each for its own reason", () => {
  const list = [known("Clownfish", 1), known("Green turtle", 5), known("Hawksbill turtle", 3), known("Octopus", 2), known("Parrotfish", 8), known("Anthias", 7), known("Stingray", 4), known("Moray eel", 4)];
  const picked = highlights(list);
  expect(picked.map((one) => [one.name, one.why])).toEqual([["Clownfish", "First time"], ["Hawksbill turtle", "Critically endangered"], ["Octopus", "Rare for you, 2nd time"], ["Moray eel", "Biggest"], ["Parrotfish", "Old friend, 8th time"], ["Stingray", "4th time"]]);
});
test("with six or fewer everyone is in it, once", () => {
  const names = ["Octopus", "Lobster", "My own fish"];
  expect(highlights(names.map((name) => known(name, 1))).map((one) => one.name).sort()).toEqual([...names].sort());
  expect(highlights([])).toEqual([]);
});
test("without a number it says nothing about how often", () => expect(highlights([known("Anthias")])[0].why).toBe(""));
