import { expect, test } from "vitest";
import { rise } from "./bubbles";

test("bubbles never overlap and stay inside", () => {
  for (const counts of [[1], [1, 1, 1, 1, 1], [5, 3, 3, 3, 2, 2, 2, 2], [40, 30, 12, 9, 3, 2, 2, 2]]) {
    const { high, bubbles } = rise(counts);
    bubbles.forEach((one, index) => {
      expect(one.x - one.r).toBeGreaterThanOrEqual(-0.01);
      expect(one.x + one.r).toBeLessThanOrEqual(306.01);
      expect(one.y + one.r).toBeLessThanOrEqual(high);
      for (const other of bubbles.slice(index + 1)) expect(Math.hypot(one.x - other.x, one.y - other.y)).toBeGreaterThan(one.r + other.r);
    });
  }
});
