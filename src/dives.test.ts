import { expect, test } from "vitest";
import { buddiesOf, cleanDive, cleanGroup, fill, merge, met, numbered, spellSpan, strip, times, type Dive } from "./dives";
import { readBackup } from "./backup";
import { allSpots, spotOf as whereOf } from "./atlas";
import { badgesOf, earned, earnedOn, levelOf, levels, medalsOf } from "./badges";
import { factsOf, isSpecies, taxonOf } from "./facts";
import { familyOf } from "./families";
import { change, realName, realNames, setKinds } from "./kinds";
import { sighting, tidy } from "./sightings";
import { zoneOf } from "./scenes/Reef";
import { active, spotOf } from "./spots";
import { isKnown, knownAnimals, pictureOf } from "./wildlife";

const dive = (id: string, date: string, more: Partial<Dive> = {}): Dive => ({ ...cleanDive({ id, date })!, ...more });

test("a dive needs nothing but a date", () => {
  expect(cleanDive({ id: "a", date: "2026-08-01" })).toMatchObject({ place: "", animals: [] });
  expect(cleanDive({ id: "a", date: "yesterday" })).toBeNull();
});
test("a comma or a point, and nonsense is left out", () => {
  const tidy = cleanDive({ id: "a", date: "2026-08-01", depth: "18,5", temp: "warm", minutes: -4, animals: ["Turtle", "turtle ", ""] })!;
  expect(tidy.depth).toBe(18.5);
  expect(tidy.temp).toBeUndefined();
  expect(tidy.minutes).toBeUndefined();
  expect(tidy.animals).toEqual(["Turtle"]);
});
test("dives are numbered by date, on from the earlier ones", () => {
  const found = numbered([dive("b", "2026-08-02"), dive("a", "2026-08-01"), dive("c", "2026-08-02", { time: "09:00" })], 10);
  expect([found.get("a"), found.get("b"), found.get("c")]).toEqual([11, 12, 13]);
});
test("animals are counted once per dive, whatever the capitals", () => {
  const found = met([dive("a", "2026-08-01", { animals: ["Green turtle"] }), dive("b", "2026-08-02", { animals: ["green turtle", "Octopus"] })]);
  expect(found.map((one) => [one.name, one.dives.length])).toEqual([["Green turtle", 2], ["Octopus", 1]]);
});
test("restoring keeps what was changed last and adds what is missing", () => {
  const found = merge([dive("a", "2026-08-01", { note: "new", changed: 5 })], [dive("a", "2026-08-01", { note: "old", changed: 2 }), dive("b", "2026-08-02")]);
  expect(found.map((one) => one.note)).toEqual(["new", ""]);
});
test("only a DeepDive backup is read", () => {
  expect(readBackup("{}")).toBeNull();
  expect(readBackup("nonsense")).toBeNull();
  expect(readBackup(JSON.stringify({ app: "deepdive", dives: [{ id: "a", date: "2026-08-01" }, { id: "b" }] }))).toMatchObject({ dives: [{ id: "a" }], skipped: 1 });
});
test("the stars of the first version become a feeling", () => {
  expect([5, 4, 3, 2, 1].map((rating) => cleanDive({ id: "a", date: "2026-08-01", rating })!.feel)).toEqual(["great", "good", "okay", "bad", "bad"]);
  expect(cleanDive({ id: "a", date: "2026-08-01", feel: "odd", weather: "sunny" })).toMatchObject({ feel: "", weather: "sunny" });
});
test("a dive follows its group, except where it says something else", () => {
  const group = cleanGroup({ id: "g", name: "Course", kind: "course", school: "School", suit: "5 mm", buddy: "Sam" })!;
  const own = dive("a", "2026-08-01", { group: "g", suit: "7 mm" });
  expect(fill(own, group)).toMatchObject({ school: "School", suit: "7 mm", buddy: "Sam" });
  expect(strip(fill(own, group), group)).toEqual(own);
  expect(fill(own, { ...group, buddy: "Noor" }).buddy).toBe("Noor");
});
test("changing a dive does not move it within its day", () => {
  const found = numbered([dive("a", "2026-08-01", { made: 1, changed: 9 }), dive("b", "2026-08-01", { made: 2, changed: 2 })], 0);
  expect([found.get("a"), found.get("b")]).toEqual([1, 2]);
});
test("a backup keeps the groups, and an older one without them still works", () => {
  const text = (more: object) => JSON.stringify({ app: "deepdive", dives: [], ...more });
  expect(readBackup(text({ groups: [{ id: "g", name: "Trip" }, { id: "h" }] }))!.groups).toMatchObject([{ id: "g", kind: "trip" }]);
  expect(readBackup(text({}))!.groups).toEqual([]);
});
test("the days of a group", () => {
  expect(spellSpan("2023-05-24", "2023-05-25")).toBe("24 and 25 May 2023");
  expect(spellSpan("2023-05-24", "2023-05-29")).toBe("24 to 29 May 2023");
  expect(spellSpan("2023-05-24", "2023-06-02")).toBe("24 May to 2 Jun 2023");
});
test("ten levels, each step bigger, and the first six where they were", () => {
  expect(levels.slice(0, 6)).toEqual([0, 5, 15, 25, 45, 75]);
  const steps = levels.slice(1).map((from, index) => from - levels[index]);
  expect(steps.slice(3).every((step, index) => step > steps[index + 2])).toBe(true);
  expect([levelOf(119).at, levelOf(120).at, levelOf(600)]).toEqual([5, 6, { at: 9, left: 0, part: 1 }]);
});
test("levels go by dives and kinds", () => {
  expect(levelOf(0)).toMatchObject({ at: 0, left: 5 });
  expect(levelOf(36)).toMatchObject({ at: 3, left: 9 });
  expect(levelOf(500)).toMatchObject({ at: 8, left: 100 });
});
test("a badge belongs to the dive that earned it", () => {
  const all = badgesOf([dive("b", "2026-08-02", { night: true, animals: ["Octopus"] }), dive("a", "2026-08-01", { place: "The old shipwreck" })]);
  const got = (name: string) => all.find((one) => one.name === name)!.got?.id;
  expect([got("First bubbles"), got("Eight arms"), got("Wreck diver"), got("Hello manta")]).toEqual(["a", "b", "a", undefined]);
});
test("every animal has its facts, and every badge about an animal a picture", () => {
  expect(knownAnimals.filter((name) => !factsOf(name))).toEqual([]);
  expect(knownAnimals.filter((name) => !spotOf(name))).toEqual([]);
  expect([...badgesOf([]).map((one) => one.mark), ...medalsOf([], [], new Map()).map((one) => one.mark)].filter((mark) => !mark.startsWith("icon:") && !pictureOf(mark))).toEqual([]);
});

test("a card names a family, unless it is about a whole order or class", () => {
  expect(knownAnimals.filter((name) => !taxonOf(name))).toEqual(["Nudibranch", "Sea star", "Crab", "Sea urchin", "Ostracod"]);
  expect([isSpecies(factsOf("Hammerhead")!), isSpecies(factsOf("Crab")!), isSpecies(factsOf("Ostracod")!)]).toEqual([true, false, false]);
});

test("another name joins two animals, and keeps following", () => {
  let kinds = change([], "Nemo", "Clown fish", {}, false, 1);
  kinds = change(kinds, "Clown fish", "Clownfish", {}, true, 2);
  setKinds(kinds);
  expect(realNames(["Nemo", "clown fish", "Clownfish", "Crab"])).toEqual(["Clownfish", "Crab"]);
  expect(readBackup(JSON.stringify({ app: "deepdive", dives: [], animals: kinds }))!.animals).toEqual(kinds);
  setKinds(change([], "Thresher", "Thresher", { group: "Sharks", zone: "open" }, false, 1));
  expect([familyOf("thresher"), zoneOf("Thresher"), familyOf("Crab")]).toEqual(["Sharks", "open", "Crabs"]);
  // Back to its first name, without a loop.
  setKinds(change(change([], "A", "B", {}, false, 1), "B", "A", {}, false, 2));
  expect([realName("A"), realName("B")]).toEqual(["A", "A"]);
  setKinds([]);
});
test("an animal without a dive counts as met, once for every trip", () => {
  const seen = tidy([sighting("Hawksbill turtle", "g", 1), sighting("hawksbill turtle", "g", 2), sighting("Tiger shark", "", 1)]);
  const one = [dive("a", "2026-08-01", { animals: ["Hawksbill turtle"] })];
  expect(met(one, seen).map((animal) => [animal.name, times(animal)])).toEqual([["Hawksbill turtle", 2], ["Tiger shark", 1]]);
  const badge = (name: string) => badgesOf(one, seen).find((other) => other.name === name)!;
  expect([badge("Turtle time").got?.id, badge("Shark!").loose, badge("Hello manta").loose]).toEqual(["a", true, false]);
  expect(readBackup(JSON.stringify({ app: "deepdive", version: 3, dives: [], sightings: seen }))!.sightings).toEqual(seen);
});
test("the sea turtle of older backups is the green turtle", () => {
  const text = (version: number) => JSON.stringify({ app: "deepdive", version, dives: [{ id: "a", date: "2026-08-01", animals: ["Sea turtle"] }] });
  expect([readBackup(text(2))!.dives[0].animals, readBackup(text(3))!.dives[0].animals]).toEqual([["Green turtle"], ["Sea turtle"]]);
});
test("the words of a dive become a place on the map", () => {
  const at = (place: string, area: string, trip = "") => { const spot = whereOf({ place, area }, trip); return spot && `${spot.name}, ${spot.country}, ${spot.sea}, ${spot.continent}`; };
  expect(at("Salt Pier", "Bonaire")).toBe("Bonaire, Caribbean Netherlands, Caribbean Sea, South America");
  expect([at("", "Curaçao"), at("", "Saba")].map((one) => one!.split(", ").pop())).toEqual(["South America", "North America"]);
  expect(at("Shark Point", "Indonesia", "Gili Islands 2025")).toBe("Gili Islands, Indonesia, Bali Sea, Asia");
  expect(at("Coral Garden, Tulamben", "Bali, Indonesia")).toBe("Bali, Indonesia, Bali Sea, Asia");
  // A name from elsewhere does not move a dive to another country, and half a word is no place.
  expect(at("Bali Hai", "Mexico")).toBe("Mexico, Mexico, , North America");
  expect(at("Balinese wall", "")).toBeUndefined();
  expect(at("", "Tenerife")).toBe("Canary Islands, Spain, Atlantic Ocean, Europe");
  expect(allSpots.filter((spot) => !spot.continent || Math.abs(spot.lon) > 180 || spot.lat < -58 || spot.lat > 80)).toEqual([]);
});
test("a medal goes from bronze up, and tells you when you get it", () => {
  const dives = ["Bonaire", "Bali", "Egypt"].map((area, index) => dive(`${index}`, `2026-08-0${index + 1}`, { area }));
  const medal = medalsOf(dives, [], new Map()).find((one) => one.name === "Continents")!;
  expect([medal.count, medal.at]).toEqual([3, 2]);
  expect(earned(dives, [], new Map())).toContain("Gold for continents");
});
test("day and night animals are known, and in one list only", () => {
  const all = [...active.night, ...active.day];
  expect(all.filter((name) => !isKnown(name))).toEqual([]);
  expect(new Set(all).size).toBe(all.length);
});

test("every kind of shark counts for the shark badge", () => {
  const got = (name: string) => badgesOf([dive("a", "2026-08-01", { animals: [name] })]).find((one) => one.name === "Shark!")!.got;
  expect(["Hammerhead", "Angel shark", "Reef shark"].every(got)).toBe(true);
  expect(got("Angelfish")).toBeUndefined();
});

test("counts every buddy once", () => {
  expect(buddiesOf([{ buddy: "" }, { buddy: "Sam and Noor" }, { buddy: "sam, Alex" }, { buddy: "Sandy & Kim" }])).toEqual(["sam", "Noor", "Alex", "Sandy", "Kim"]);
});

test("a dive shows what it earned, and takes it along when it is deleted", () => {
  const first = dive("a", "2026-08-01", { area: "Bali, Indonesia" }), wreck = dive("b", "2026-08-02", { area: "Bali, Indonesia", place: "The old shipwreck" }), away = dive("c", "2026-08-03", { area: "Bonaire", animals: ["Octopus"] });
  const all = [away, wreck, first];
  const from = (one: Dive) => { const { badges, medals } = earnedOn(all, one, [], new Map()); return [...badges.map(({ name }) => name), ...medals.map(({ name }) => name)]; };
  expect(from(first)).toEqual(["First bubbles", "Continents", "Countries", "Seas"]);
  expect(from(wreck)).toEqual(["Wreck diver"]);
  expect(from(away)).toEqual(["Eight arms", "Continents"]);
  expect(earned(all, [], new Map())).toContain("Wreck diver");
  expect(earned([away, first], [], new Map())).not.toContain("Wreck diver");
  // Someone else on the list earned it too: then it stays, on that dive.
  const again = dive("d", "2026-08-04", { place: "Another wreck" });
  expect(badgesOf([again, away, first]).find(({ name }) => name === "Wreck diver")!.got!.id).toBe("d");
});
