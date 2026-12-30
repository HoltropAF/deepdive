import { expect, it } from "vitest";
import { lights, moodAt } from "./light";

it("goes from morning to night", () => {
  expect([5, 6, 9, 10, 16, 17, 20, 21, 0].map(moodAt)).toEqual(["night", "morning", "morning", "midday", "midday", "evening", "evening", "night", "night"]);
  expect(lights.map(([id]) => id)).toEqual(["page", "tab", "clock"]);
});
