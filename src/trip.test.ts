import { expect, test } from "vitest";
import { cleanDive, cleanGroup, type Dive, type Group } from "./dives";
import { cleanProfile } from "./settings";
import { bestOf } from "./training";
import { countdown, livesAt, pickOf, weightsOf } from "./trip";

test("counts down in days, weeks and months", () => {
  const said = (to: string) => Object.values(countdown("2026-12-30", to)).join(" ");
  expect([said("2026-12-30"), said("2026-12-31"), said("2027-01-15"), said("2027-02-14"), said("2027-06-12")]).toEqual(["0 days", "1 day", "16 days", "7 weeks", "5 months"]);
});
test("who lives where you go", () => {
  expect(livesAt("Philippines")).toEqual(expect.arrayContaining(["Clownfish", "Whale shark", "Green turtle"]));
  expect(livesAt("Philippines")).not.toContain("Stingray"); // the southern stingray lives in the Atlantic
  expect(livesAt("Bonaire")).toContain("Stingray");
  expect(livesAt("Bonaire")).not.toContain("Clownfish");
  expect(livesAt("Somewhere nobody knows")).toEqual([]);
});
test("a few of them, and not only turtles", () => {
  const few = pickOf(livesAt("Philippines"), ["Hawksbill turtle"]);
  expect(few).toHaveLength(12);
  expect(few[0]).toBe("Hawksbill turtle");
  expect(few.filter((name) => /turtle/i.test(name))).toHaveLength(1);
  expect(new Set(few).size).toBe(12);
});
test("the weight you had last, for every suit", () => {
  const dive = (id: string, date: string, suit: string, weight: string) => cleanDive({ id, date, suit, weight, made: 1 }) as Dive;
  const found = weightsOf([dive("c", "2026-03-01", "3 mm", "4 kg"), dive("b", "2026-02-01", "7 mm", "8 kg"), dive("a", "2026-01-01", "3 mm", "6 kg"), dive("x", "2025-01-01", "5 mm", "")]);
  expect(found.map(({ suit, weight }) => [suit, weight])).toEqual([["3 mm", "4 kg"], ["7 mm", "8 kg"]]);
});
test("the card has your highest certificate", () => {
  const group = (course: string, passed = "2024-01-01") => cleanGroup({ id: course, name: course, kind: "course", course, passed }) as Group;
  expect(bestOf([], [group("rescue"), group("open"), group("specialty"), group("divemaster", "")], "padi")?.course.id).toBe("rescue");
  expect(bestOf([], [group("try")], "padi")).toBeUndefined();
});
test("a trip and what you hope for are kept, and nonsense is not", () => {
  expect(cleanProfile({ trip: { date: "2027-02-14", area: " Philippines " }, hopes: ["Whale shark", "Whale shark", 3, ""] })).toMatchObject({ trip: { date: "2027-02-14", area: "Philippines" }, hopes: ["Whale shark"] });
  expect(cleanProfile({ trip: { date: "soon" }, hopes: "all" })).not.toHaveProperty("trip");
});
