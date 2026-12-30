import { expect, test } from "vitest";
import { cleanDive, cleanGroup, type Dive, type Group } from "./dives";
import { cleanProfile } from "./settings";
import { bestOf } from "./training";
import { ahead, cleanTrips, countdown, justBack, livesAt, pickOf, sayTrip, tripOn, weightsOf, type Trip } from "./trip";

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
const trip = (date: string, until = "", area = "Philippines"): Trip => ({ id: date, date, until, area });
test("trips are kept in order, and nonsense is not", () => {
  expect(cleanProfile({ trips: [trip("2027-08-01"), trip("2027-02-14", "2027-02-24", " Philippines "), { id: "x", date: "soon" }, null], hopes: ["Whale shark", "Whale shark", 3, ""] })).toMatchObject({ trips: [{ date: "2027-02-14", until: "2027-02-24", area: "Philippines" }, { date: "2027-08-01" }], hopes: ["Whale shark"] });
  // An end before the start is no end.
  expect(cleanTrips([trip("2027-02-14", "2027-02-01")])[0].until).toBe("");
  expect(cleanProfile({ trips: "all" })).not.toHaveProperty("trips");
});
test("knows whether a trip is coming, going on or over", () => {
  const trips = [trip("2027-02-14", "2027-02-24"), trip("2027-08-01", "", "Malta")];
  expect(ahead(trips, "2027-02-20")).toHaveLength(2);
  expect(ahead(trips, "2027-02-25").map((one) => one.area)).toEqual(["Malta"]);
  expect(tripOn(trips, "2027-02-24")?.area).toBe("Philippines");
  expect(tripOn(trips, "2027-02-25")).toBeUndefined();
  expect([sayTrip(trips[0], "2027-01-03"), sayTrip(trips[0], "2027-02-16"), sayTrip(trips[1], "2027-08-01")]).toEqual(["6 weeks until Philippines", "Philippines, day 3 of 11", "Malta today"]);
});
test("asks for your dives when you are back, until there is one", () => {
  const trips = [trip("2027-02-14", "2027-02-24")], dive = cleanDive({ id: "a", date: "2027-02-15", made: 1 }) as Dive;
  expect(justBack(trips, "2027-02-26", [])?.area).toBe("Philippines");
  expect(justBack(trips, "2027-02-26", [dive])).toBeUndefined();
  expect(justBack(trips, "2027-04-01", [])).toBeUndefined();
});
