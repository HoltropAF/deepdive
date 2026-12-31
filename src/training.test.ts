import { expect, test } from "vitest";
import { cleanDive, cleanGroup, type Dive, type Group } from "./dives";
import { agenciesNow, agencyOf, aheadOf, courseOf, freshness, gapBefore, isDone, mayGo, modulesNow, modulesOf, monthsLater, refresherNow, refreshersOf, setAgency, stopsOf, trainedOn } from "./training";
import { cleanProfile } from "./settings";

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
  expect(trainedOn(dive("a", "2025-01-01", { note: "With a ReActivate." }))).toBe("ReActivate");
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
  expect(mayGo(stops)).toBe(18);
  expect(aheadOf(stops, [], 5).next).toBeUndefined();
  expect(aheadOf(stops.filter((one) => one.done), [], 5).next?.course.id).toBe("advanced");
  expect(gapBefore(dives, "2022-09-04")).toBeUndefined();
});
test("a try dive is not a certificate", () => {
  const stops = stopsOf([dive("t", "2022-01-01", { group: "Try dive" })], [group("Try dive")]);
  expect(stops[0].done).toBe(true);
  expect(mayGo(stops)).toBe(0);
  expect(aheadOf(stops, [], 1).next?.course.id).toBe("open");
});

test("PADI and SSI each have their own line", () => {
  const dives = [1, 2, 3, 4].map((day) => dive(`o${day}`, `2022-09-0${day}`, { group: "Open Water" }));
  const groups = [group("Open Water"), group("Stress & Rescue", { course: "rescue", agency: "ssi", passed: "2024-01-01" })];
  const padi = stopsOf(dives, groups, "padi"), ssi = stopsOf(dives, groups, "ssi");
  expect(padi.map((one) => one.name)).toEqual(["Open Water"]);
  expect(ssi.map((one) => one.course.name)).toEqual(["Diver Stress & Rescue"]);
  expect(aheadOf(ssi, padi, 30, "ssi").later[0]).toMatchObject({ course: { name: "Advanced Specialty Diver" }, why: "1 of 4 specialties, 24 of 24 dives" });
  // Rescue with SSI does not mean you have Advanced, with either of them.
  expect(aheadOf(ssi, padi, 30, "ssi").next?.course.id).toBe("advanced");
  expect(aheadOf(padi, ssi, 30, "padi").next?.course.id).toBe("advanced");
  // A certificate of the other counts as a start.
  expect(aheadOf([], padi, 4, "ssi").next?.course.name).toBe("Advanced Open Water Diver");
  expect(aheadOf([], [], 0, "padi").later.map((one) => one.course.id)).toEqual(["advanced", "rescue", "master", "divemaster"]);
});
test("a course says whose it is, also the ones from before", () => {
  expect(["Open Water course", "SSI Open Water", "Advanced Adventurer"].map((name) => agencyOf(group(name)))).toEqual(["padi", "ssi", "ssi"]);
  expect(courseOf(group("Mine", { course: "advanced", agency: "ssi" })).fixed).toEqual(["Deep Diving", "Navigation"]);
  setAgency("ssi");
  expect(courseOf(group("Mine", { course: "advanced", agency: "padi" })).fixed).toEqual(["Deep", "Underwater navigation"]);
  expect(refresherNow().name).toBe("Scuba Skills Update");
  expect(modulesNow()).toContain("Perfect Buoyancy");
  // What you did was a ReActivate, whatever you chose since.
  expect(refreshersOf([dive("r", "2024-10-08", { note: "ReActivate" })], [])[0].name).toBe("ReActivate");
  setAgency();
  expect(modulesOf([dive("1", "2025-01-01", { module: "Deep" }), dive("2", "2025-01-02", { module: "Deep Diving" })])).toHaveLength(1);
});
test("numbers are kept, and only when there are any", () => {
  expect(group("A", { number: " 1234A5678 " }).number).toBe("1234A5678");
  expect(cleanProfile({ numbers: { padi: "99", ssi: "", other: "x" } }).numbers).toEqual({ padi: "99" });
  expect(cleanProfile({ numbers: {} })).not.toHaveProperty("numbers");
  expect([cleanProfile({ agency: "both" }).agency, cleanProfile({ agency: "ssi" }).agency, cleanProfile({ agency: "x" }).agency]).toEqual(["both", "ssi", undefined]);
});
test("counts how long ago it was, and what that means", () => {
  const said = (last: string, day: string) => { const { count, unit, level } = freshness(last, day); return [count, unit, level]; };
  expect(said("2026-12-29", "2026-12-30")).toEqual([1, "day", "fresh"]);
  expect(said("2026-08-30", "2026-12-30")).toEqual([4, "months", "fresh"]);
  expect(said("2026-04-30", "2026-12-30")).toEqual([8, "months", "rusty"]);
  expect(said("2025-11-02", "2026-12-30")).toEqual([14, "months", "long"]);
  expect(said("2023-08-12", "2026-12-30")).toEqual([3, "years", "long"]);
  expect(monthsLater("2026-08-31", 6)).toBe("2027-02-28");
  expect(monthsLater("2025-11-02", 6)).toBe("2026-05-02");
});
test("with both, you choose from the modules of both, each once", () => {
  setAgency("both");
  expect(agenciesNow()).toEqual(["padi", "ssi"]);
  const all = modulesNow();
  expect(all.filter((name) => /^deep/i.test(name))).toHaveLength(1);
  expect(all).toContain("Marine Ecology");
  expect(modulesNow("padi")).not.toContain("Marine Ecology");
  setAgency();
  expect(agenciesNow()).toEqual(["padi"]);
});
