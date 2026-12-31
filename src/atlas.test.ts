import { expect, test } from "vitest";
import { cleanFound, rememberFound, spotOf } from "./atlas";

const at = (area: string) => { const spot = spotOf({ place: "", area }); return spot && `${spot.name}, ${spot.country}`; };
test("an area says more than the middle of its country", () => {
  expect([at("Borneo, Indonesia"), at("Borneo"), at("Zanzibar"), at("Crete"), at("Yap"), at("Pemba, Mozambique"), at("Okinawa, Japan")]).toEqual(["Kalimantan, Indonesia", "Sabah, Malaysia", "Zanzibar, Tanzania", "Crete, Greece", "Yap, Micronesia", "Mozambique, Mozambique", "Okinawa, Japan"]);
});
test("a place you looked up comes first", () => {
  expect(at("My own reef")).toBeUndefined();
  rememberFound(cleanFound({ "my own reef": { name: "My own reef", country: "Egypt", lon: 34, lat: 26 }, wrong: { name: "x", country: "y", lon: 500, lat: 0 } }));
  expect(at("My own  Reef")).toBe("My own reef, Egypt");
  expect(spotOf({ place: "", area: "My own reef" })?.continent).toBe("Africa");
  rememberFound({});
  expect(at("My own reef")).toBeUndefined();
});
