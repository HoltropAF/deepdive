import { expect, it } from "vitest";
import { cleanDive, type Dive } from "./dives";
import { cleanKits, kitOf, waterOf } from "./kits";

const dive = (more: object): Dive => cleanDive({ id: Math.random().toString(36).slice(2), date: "2026-01-01", place: "Reef", ...more })!;
it("only goes by a temperature you filled in", () => {
  expect(waterOf(dive({ temp: 27 }))).toBe("warm");
  expect(waterOf(dive({ temp: 18, suit: "3 mm" }))).toBe("cool");
  expect(waterOf(dive({ temp: 9 }))).toBe("cold");
  expect(waterOf(dive({ area: "Curaçao", suit: "dry" }))).toBe("any");
});
it("shows weights as a range, and only fills in what you mostly use", () => {
  const usual = kitOf("any", [dive({ weight: "6 kg, a bit light" }), dive({ weight: "3 kg, too light", suit: "3 mm", gear: "Mask, fins" }), dive({ suit: "3 mm" }), dive({ temp: 9, weight: "12 kg" })]);
  expect(usual.kit).toEqual({ suit: "3 mm", weight: "3 to 6 kg", tank: "", gear: "Mask, fins" });
  expect(usual.fill).toEqual({ suit: "3 mm", weight: "", tank: "", gear: "Mask, fins" });
  expect(usual.used("weight").map((one) => [one.value, one.dives.length, one.dives[0].felt])).toEqual([["3 kg", 1, "too light"], ["6 kg", 1, "a bit light"]]);
});
it("puts what you set yourself first", () => {
  const kits = cleanKits({ warm: { weight: " 6 kg ", suit: 3, tank: "" }, hot: { suit: "none" } });
  expect(kits).toEqual({ warm: { weight: "6 kg" } });
  const warm = kitOf("warm", [dive({ temp: 28, weight: "4 kg", suit: "shorty" })], kits);
  expect(warm.kit).toMatchObject({ weight: "6 kg", suit: "shorty" });
  expect(warm.fill).toMatchObject({ weight: "6 kg", suit: "shorty" });
});
