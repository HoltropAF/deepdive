import { expect, test } from "vitest";
import { cleanDive, cleanGroup, type Dive, type Group } from "./dives";
import { courseOf, gapBefore, isDone, isRusty, mayGo, modulesNow, modulesOf, nextOf, refresherNow, refreshersOf, setAgency, stopsOf, trainedOn } from "./training";

const dive = (id: string, date: string, more = {}) => cleanDive({ id, date, made: 1, ...more }) as Dive;
const group = (name: string, more = {}) => cleanGroup({ id: name, name, kind: "course", ...more }) as Group;

test("the name of a course says what it is", () => {
  const ids = ["Open Water course", "PADI Advanced Open Water", "Advanced Adventurer", "PADI ReActivate", "Wreck diver", "Rescue", "Discover Scuba Diving", "Something"].map((name) => courseOf(group(name)).id);
  expect(ids).toEqual(["open", "advanced", "advanced", "refresher", "specialty", "rescue", "try", "other"]);
  expect(courseOf(group("Bali", { course: "advanced" })).id).toBe("advanced");
});
test("a group keeps only what it can use", () => {
  expect(group("A", { course: "nonsense", passed: "yesterday", limit: "x" })).not.toHaveProperty("course");
  expect(group("A", { course: "open", passed: "2024-05-12", limit: "21" })).toMatchObject({ course: "open", passed: "2024-05-12", limit: 21 });
});
test("a refresher in a note counts, unless you say no", () => {
  expect(trainedOn(dive("a", "2025-01-01", { note: "With a ReActivate." }))).toBe("Refresher");
  expect(trainedOn(dive("a", "2025-01-01", { note: "With a ReActivate.", module: "none" }))).toBe("");
  expect(trainedOn(dive("a", "2025-01-01", { note: "Nice fish" }))).toBe("");
});
test("five different modules make an advanced course", () => {
  const its = ["Deep", "Underwater navigation", "Night", "night", "Wreck"].map((module, index) => dive(`${index}`, "2025-01-01", { group: "Advanced", module }));
  expect(modulesOf(its)).toHaveLength(4);
  expect(isDone(group("Advanced"), its)).toBe(false);
  expect(isDone(group("Advanced"), [...its, dive("5", "2025-01-02", { group: "Advanced", module: "Drift" })])).toBe(true);
  expect(isDone(group("Rescue"), its)).toBe(false);
  expect(isDone(group("Rescue", { passed: "2025-01-02" }), [])).toBe(true);
});
test("the line has your courses, and a refresher stands apart with the break before it", () => {
  const dives = [dive("r", "2024-10-08", { group: "trip", note: "ReActivate" }), ...[1, 2, 3, 4].map((day) => dive(`o${day}`, `2022-09-0${day}`, { group: "Open Water" }))];
  const stops = stopsOf(dives, [group("Open Water"), cleanGroup({ id: "trip", name: "Lagoon", kind: "trip" })!, group("Rescue")]);
  expect(stops.map((one) => [one.name, one.done, one.gap])).toEqual([["Open Water", true, undefined], ["Rescue", false, undefined]]);
  expect(refreshersOf(dives, []).map((one) => [one.name, one.gap])).toEqual([["ReActivate", "2 years"]]);
  expect(isRusty("2025-11-02", "2026-02-01")).toBe(false);
  expect(isRusty("2025-11-02", "2026-12-30")).toBe(true);
  expect(isRusty(undefined, "2026-12-30")).toBe(false);
  expect(mayGo(stops)).toBe(18);
  expect(nextOf(stops, 5)).toBeUndefined();
  expect(nextOf(stops.filter((one) => one.done), 5)?.course.id).toBe("advanced");
  expect(gapBefore(dives, "2022-09-04")).toBeUndefined();
});
test("a try dive is not a certificate", () => {
  const stops = stopsOf([dive("t", "2022-01-01", { group: "Try dive" })], [group("Try dive")]);
  expect(stops[0].done).toBe(true);
  expect(mayGo(stops)).toBe(0);
  expect(nextOf(stops, 1)?.course.id).toBe("open");
});

test("PADI and SSI each have their own names, and a course keeps the one it was made with", () => {
  const padi = group("Mine", { course: "advanced", agency: "padi" });
  setAgency("ssi");
  expect(refresherNow().name).toBe("Scuba Skills Update");
  expect(modulesNow()).toContain("Perfect Buoyancy");
  expect(courseOf(padi).fixed).toEqual(["Deep", "Underwater navigation"]);
  expect(courseOf(group("Mine", { course: "advanced" })).fixed).toEqual(["Deep Diving", "Navigation"]);
  expect(modulesOf([dive("1", "2025-01-01", { module: "Deep" }), dive("2", "2025-01-02", { module: "Deep Diving" })])).toHaveLength(1);
  // A level only PADI has stays what it was.
  expect(courseOf(group("Mine", { course: "adventure", agency: "padi" })).name).toBe("Adventure Diver");
  setAgency();
});
