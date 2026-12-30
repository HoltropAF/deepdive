import { drawnAs, pictureOf } from "./wildlife";
import { describe, expect, it } from "vitest";
import { prompt, readAnswer } from "./aiDives";
import { markOf } from "./badges";
import { makeBackup, readBackup } from "./backup";
import { cleanDive, yearsAgo } from "./dives";
import { isFullMoon, secretsOf } from "./secrets";
import { cleanBirthday, easterSunday, seasonOf } from "./seasons";
import { cleanProfile } from "./settings";
import { trickOf } from "./tricks";

let made = 0;
const id = () => `id-${++made}`;
const dive = (more: object) => cleanDive({ id: "one", date: "2026-08-20", changed: 1, ...more })!;

describe("dives from an AI", () => {
  it("reads the example of its own prompt", () => {
    const { dives, groups, problems } = readAnswer(prompt, [], [], id);
    expect(problems).toEqual([]);
    expect(dives[0]).toMatchObject({ date: "2026-08-14", time: "09:30", depth: 17.4, minutes: 48, airIn: 200, airOut: 60, entry: "boat", stop: true, animals: ["Green turtle", "Clownfish"], group: groups[0].id });
    expect(dives[0].night).toBeUndefined();
    expect(groups[0]).toMatchObject({ name: "Open Water course", kind: "course" });
  });
  it("is forgiving, and says what it could not use", () => {
    const { dives, problems } = readAnswer('Here!\n```json\n[{"date":"2026-05-02","depth":"17,4 m","animals":"green turtle, odd fish"},{"place":"x"},{"date":"2999-01-01"}]\n``` done', [], [], id);
    expect(dives).toHaveLength(1);
    expect(dives[0]).toMatchObject({ depth: 17.4, animals: ["Green turtle", "Odd fish"] });
    expect(problems).toHaveLength(2);
  });
  it("adds nothing twice, and uses a trip you have", () => {
    const had = dive({ depth: 12, minutes: 40, place: "Reef" });
    const trip = { ...readAnswer(prompt, [], [], id).groups[0], id: "trip", name: "Bali" };
    const found = readAnswer('{"dives":[{"date":"2026-08-20","place":"reef","depth":12,"minutes":40},{"date":"2026-08-21","group":"bali"},{"date":"2026-08-21","group":"bali"}]}', [had], [trip], id);
    expect([found.dives.length, found.there, found.groups.length, found.dives[0].group]).toEqual([1, 2, 0, "trip"]);
  });
  it("refuses what is no list", () => {
    expect(() => readAnswer("Sorry, I can’t.", [], [], id)).toThrow("no dives");
    expect(() => readAnswer('```json\n{"dives":[{"date":', [], [], id)).toThrow();
  });
});

it("keeps at most three photos, and an old dive looks the same as before", () => {
  expect(dive({ photos: ["photo-1", "photo-2", "photo-2", "photo-3", "photo-4", "../x"] }).photos).toEqual(["photo-1", "photo-2", "photo-3"]);
  expect("photos" in dive({ photos: [] })).toBe(false);
});
it("puts photos in a backup, and only takes real ones back", () => {
  const profile = cleanProfile({});
  const good = { name: "photo-1", data: "data:image/jpeg;base64,/9j/4AAQ" };
  const text = makeBackup([dive({ photos: ["photo-1"] })], [], [], [], profile, [good, { name: "photo-2", data: "data:text/html;base64,AAAA" }]);
  expect(readBackup(text)!.photos).toEqual([good]);
  expect(readBackup(makeBackup([dive({})], [], [], [], profile))!.photos).toEqual([]);
});
it("knows how long ago a dive was", () => {
  expect(yearsAgo("2024-08-20", "2026-08-20")).toEqual({ years: 2, exact: true });
  expect(yearsAgo("2025-12-31", "2027-01-02")).toEqual({ years: 1, exact: false });
  expect(yearsAgo("2026-08-20", "2026-08-20")).toBeNull();
  expect(yearsAgo("2025-08-10", "2026-08-20")).toBeNull();
});
it("knows the special days", () => {
  expect(easterSunday(2027).toDateString()).toContain("Mar 28");
  const on = (month: number, day: number, birthday = "") => seasonOf(new Date(2027, month - 1, day), birthday);
  expect([on(12, 24), on(1, 1), on(2, 14), on(10, 31), on(3, 28), on(4, 27), on(12, 5), on(6, 6), on(6, 6, "06-06"), on(2, 28, "02-29")]).toEqual(["christmas", "newyear", "valentine", "halloween", "easter", "kingsday", "sinterklaas", "", "birthday", "birthday"]);
  expect([cleanBirthday("02-29"), cleanBirthday("02-30"), cleanBirthday("-"), cleanBirthday(3)]).toEqual(["02-29", "", "", ""]);
});
it("finds the secrets in your dives", () => {
  expect([isFullMoon("2026-08-28"), isFullMoon("2026-08-12")]).toEqual([true, false]);
  const got = secretsOf([dive({ night: true, date: "2026-08-28" }), dive({ id: "two", date: "2025-01-01" })], ["pop"], "08-28").filter((one) => one.got).map((one) => one.id);
  expect(got).toEqual(["pop", "birthday", "newyear", "moon"]);
  expect(cleanProfile({ secrets: ["pop", "pop", 3, "<b>"], birthday: "13-01" })).toEqual({ name: "", level: "", before: 0, secrets: ["pop"] });
});
it("gives every prize an animal, and every animal a trick", () => {
  expect([markOf("Found Nemo"), markOf("Gold for dives")]).toEqual(["Clownfish", "icon:dive"]);
  expect(["Pufferfish", "Octopus", "Flounder", "Lionfish"].map(trickOf)).toEqual(["puff", "ink", "bury", "dash"]);
});

it("counts the badges you lost, and keeps that in your profile", () => {
  const trial = (tries?: number) => secretsOf([], [], "", tries).find((one) => one.id === "trial")!;
  expect(trial().got).toBe(false);
  expect(trial(1)).toMatchObject({ got: true, times: 1 });
  expect(trial(3).how).toContain("3 times");
  expect(cleanProfile({ tries: 2.2 }).tries).toBe(2);
  expect(cleanProfile({ tries: -4 }).tries).toBeUndefined();
});
it("borrows the drawing of a relative, and never of a stranger", () => {
  expect([drawnAs("Sea turtle"), drawnAs("Lemon shark"), drawnAs("Octopus"), drawnAs("Something odd")]).toEqual(["Green turtle", "Reef shark", "Octopus", undefined]);
  expect(pictureOf("Sea turtle")).toBe(pictureOf("Green turtle"));
});
