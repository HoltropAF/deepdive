import { describe, expect, it } from "vitest";
import { factsOf, taxonOf } from "./facts";
import { PLATE, plateOf, pointers } from "./plates";
import { knownAnimals } from "./wildlife";

describe("the plates", () => {
  it.each(knownAnimals)("%s has one that is complete", (name) => {
    const plate = plateOf(name)!;
    expect(plate.phylum && plate.class).toBeTruthy();
    if (taxonOf(name)) expect(plate.order).toBeTruthy();
    expect(plate.marks.length).toBeGreaterThanOrEqual(3);
    expect(plate.marks.length).toBeLessThanOrEqual(4);
    for (const { at, name: mark, why } of plate.marks) {
      expect(Math.min(...at) >= 0 && Math.max(...at) <= 100).toBe(true);
      expect([mark, mark.length <= 30, why.length <= 66]).toEqual([mark, true, true]);
      expect(`${mark} ${why}`).not.toMatch(/[–—]/);
    }
    for (const [west, south, east, north] of plate.range) expect(west < east && south < north && west >= -180 && east <= 180 && south >= -90 && north <= 90).toBe(true);
    expect(plate.range.length).toBeGreaterThan(0);
    expect(factsOf(name)).toBeDefined();
  });
  it("keeps the numbers on the plate and apart from each other", () => {
    for (const name of knownAnimals) {
      const spots = pointers(plateOf(name)!.marks);
      for (const [index, a] of spots.entries()) {
        expect(a.x >= 12 && a.x <= PLATE.wide - 12 && a.y >= 12 && a.y <= PLATE.high - 12).toBe(true);
        for (const b of spots.slice(index + 1)) expect([name, Math.hypot(a.x - b.x, a.y - b.y) > 26]).toEqual([name, true]);
      }
    }
  });
});
