import { expect, test } from "vitest";
import { cleanDive } from "../dives";
import { passes, sorted } from "./DiveTable";

const dives = [["a", 12, 50], ["b", undefined, 30], ["c", 20, undefined], ["d", 5, 41]].map(([id, depth, minutes], index) => cleanDive({ id, date: `2026-01-0${index + 1}`, depth, minutes })!);
const order = (by: "date" | "depth" | "minutes", up: boolean) => sorted(dives, { by, up }).map((dive) => dive.id).join("");

test("sorts both ways, and what is not filled in comes last", () => {
  expect(["date", "depth", "minutes"].map((by) => order(by as "date", false))).toEqual(["dcba", "cadb", "adbc"]);
  expect(["date", "depth", "minutes"].map((by) => order(by as "date", true))).toEqual(["abcd", "dacb", "bdac"]);
});

test("filters go together", () => {
  const dive = cleanDive({ id: "a", date: "2026-01-01", night: true, led: "guide", entry: "shore" })!;
  expect([{}, { night: "night" }, { night: "night", entry: "shore" }, { night: "night", entry: "boat" }, { led: "own" }].map((picked) => passes(dive, picked))).toEqual([true, true, true, false, false]);
});
