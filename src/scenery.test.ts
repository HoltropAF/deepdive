import { expect, it } from "vitest";
import { cardId } from "./cards";
import { cleanDive } from "./dives";
import { placeOf, placesFor, scenes, scenesOf } from "./scenery";

const buddy = (name: string, date: string, scene?: number, more = {}) => ({ name, dives: [cleanDive({ id: name, date, ...more })!], ...(scene && { card: { kind: "buddy" as const, name, changed: 1, scene } }) });
it("has twenty places, each with its picture", () => {
  expect(new Set(scenes.map((one) => one.image)).size).toBe(20);
  expect(scenes.every((one) => one.image)).toBe(true);
});
it("only offers places that fit your dives together", () => {
  const offers = (more: object) => placesFor(buddy("Sam", "2026-05-01", undefined, more).dives).map((index) => scenes[index].name);
  expect(offers({ place: "Somewhere" })).toEqual(["sand", "the-blue", "boulders"]);
  expect(offers({ place: "House reef", entry: "boat", depth: 12 })).toEqual(["coral-garden", "sea-fans", "sand", "under-the-boat", "the-blue", "boulders", "sponge-reef"]);
  expect(offers({ place: "Somewhere", night: true })).toContain("night");
  expect(offers({ place: "House reef" })).not.toContain("night");
  expect(placesFor([]).length).toBe(3);
});
it("keeps the place you chose, and never puts anyone where they were not", () => {
  const all = [...Array.from({ length: 12 }, (_, index) => buddy(`Buddy ${index}`, "2026-01-10", undefined, { place: "House reef" })), buddy("Sam", "2026-05-01", 6)];
  const chosen = scenesOf(all);
  expect(chosen.get(cardId("buddy", "Sam"))).toBe(5);
  for (const one of all.slice(0, 12)) expect(placesFor(one.dives)).toContain(chosen.get(cardId("buddy", one.name)));
});
it("follows your last dive together, until you choose", () => {
  const at = (more: object) => scenes[scenesOf([buddy("Sam", "2026-05-01", undefined, more)]).get(cardId("buddy", "Sam"))!].name;
  expect(at({ night: true, place: "House reef" })).toBe("night");
  expect(at({ place: "The old shipwreck" })).toBe("wreck");
  expect(at({ entry: "lake", place: "Deep end" })).toBe("lake");
  expect(at({ place: "White wall", time: "18:10" })).toBe("drop-off");
  expect(at({ place: "House reef", time: "18:10" })).toBe("evening");
  expect(scenes[scenesOf([buddy("Sam", "2026-05-01", 6, { night: true })]).get(cardId("buddy", "Sam"))!].name).toBe("wreck");
  expect(placeOf(undefined)).toBeUndefined();
});
it("does not put a whole group at the same wall, but does at night", () => {
  const all = (more: object) => new Set(scenesOf(["Sam", "Noor", "Mila"].map((name) => buddy(name, "2026-05-01", undefined, more))).values()).size;
  expect(all({ place: "White wall" })).toBe(3);
  expect(all({ place: "White wall", night: true })).toBe(1);
});
