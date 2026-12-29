import { expect, test } from "vitest";
import { shapeOf } from "./DiveCalendar";

test("months start on the right day of the week", () => {
  expect(shapeOf(2026, 0)).toEqual({ days: 31, before: 3 }); // a Thursday
  expect(shapeOf(2024, 1)).toEqual({ days: 29, before: 3 }); // a leap year
  expect(shapeOf(2023, 9)).toEqual({ days: 31, before: 6 }); // a Sunday
});
