import { expect, it } from "vitest";
import { cleanDive, type Dive } from "./dives";
import { kinOf, knownNames, meant, offers, plain, settle, world } from "./names";

const dive = (id: string, date: string, more: Partial<Dive> = {}) => cleanDive({ id, date, ...more })!;
it("sees capitals and accents as the same name, and keeps the nicest", () => {
  expect(plain("  CURAÇAO ")).toBe("curacao");
  const dives = [dive("a", "2026-01-01", { area: "curacao" }), dive("b", "2026-01-02", { area: "Curaçao" }), dive("c", "2026-01-03", { area: "Bonaire" })];
  expect(knownNames(dives, [], "area")).toEqual(["Curaçao", "Bonaire"]);
  expect(settle("CURACAO", ["Curaçao"])).toBe("Curaçao");
  expect(settle("Curaçao", ["curacao"])).toBe("Curaçao");
  expect(settle("Somewhere new", ["Curaçao"])).toBe("Somewhere new");
});
it("asks about a typo, but not about another name", () => {
  const known = ["Curaçao", "Blue Bay Divers", "Site 1", "Bali, Indonesia", "Sam"];
  expect(meant("Curacoa", known)).toBe("Curaçao");
  expect(meant("Blue Bay Diverz", known)).toBe("Blue Bay Divers");
  expect(meant("Balli", known)).toBe("Bali, Indonesia");
  expect(meant("Site 2", known)).toBeUndefined();
  expect(meant("Pam", known)).toBeUndefined();
  expect(meant("Bonaire", known)).toBeUndefined();
  expect(meant("curaçao", known)).toBeUndefined();
  expect(offers("blue", known)).toEqual({ names: ["Blue Bay Divers"], guess: false });
  expect(offers("Curacoa", known)).toEqual({ names: ["Curaçao"], guess: true });
  expect(world).toContain("Curaçao");
});
it("finds the dives of the same week", () => {
  const dives = [dive("a", "2026-08-01", { area: "Bali, Indonesia", school: "Blue Bay" }), dive("b", "2026-08-05", { place: "Tulamben" }), dive("c", "2026-07-20", { area: "Bali, Indonesia" }), dive("d", "2026-08-06", { area: "Bonaire" })];
  const from = (more: Partial<Dive>) => kinOf(dives, dive("new", "2026-08-07", more)).map((one) => `${one.dive.id}: ${one.why}`);
  expect(from({ area: "bali indonesia" })).toEqual(["b: the same country", "a: the same area"]);
  expect(from({ school: "BLUE BAY" })).toEqual(["a: the same school"]);
  expect(from({ place: "tulamben" })[0]).toBe("b: the same place");
  expect(from({})).toEqual([]);
  expect(from({ area: "Netherlands" })).toEqual([]);
});
