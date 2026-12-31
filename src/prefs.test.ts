import { expect, test } from "vitest";
import { momentNow, pref, setPref } from "./prefs";
import { write } from "./storage";

test("without a choice everything is as it was", () => {
  expect([pref("start"), pref("moment"), pref("dutch"), pref("party"), pref("stop")]).toEqual(["home", "last", true, true, false]);
});
test("a choice is kept, and nonsense falls back", () => {
  setPref("start", "logs");
  expect(pref("start")).toBe("logs");
  write("dd-pref-start", "nowhere");
  expect(pref("start")).toBe("home");
});
test("Wildlife by day or at night", () => {
  expect(momentNow("night", 12)).toBe("night");
  setPref("moment", "day");
  expect(momentNow("night", 23)).toBe("day");
  setPref("moment", "clock");
  expect([6, 7, 18, 19].map((hour) => momentNow("day", hour))).toEqual(["night", "day", "day", "night"]);
});
