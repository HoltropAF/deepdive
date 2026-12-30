import { expect, it } from "vitest";
import { cardId } from "./cards";
import { faceOf, facesOf, LOOKS, nextLook, pick } from "./faces";

const buddy = (name: string, date = "2026-01-01", look?: number) => ({ name, dives: [{ date }], ...(look && { card: { kind: "buddy" as const, name, changed: 1, look } }) });
const shape = (look: number) => { const { style, hair } = faceOf(look); return `${style} ${hair}`; };

it("gives no two buddies the same face", () => {
  const faces = [...facesOf(Array.from({ length: 30 }, (_, index) => buddy(`Buddy ${index}`))).values()];
  expect(new Set(faces.map(shape)).size).toBe(30);
});
it("keeps the face you chose, and the ones you know when someone new comes", () => {
  const known = [buddy("Sam", "2025-01-01", 12), buddy("Noor", "2025-02-01"), buddy("Mila", "2025-03-01")];
  const before = facesOf(known), after = facesOf([buddy("Jonas", "2026-05-01"), buddy("Kim", "2026-06-01"), ...known]);
  expect(before.get(cardId("buddy", "Sam"))).toBe(12);
  for (const [id, look] of before) expect(after.get(id)).toBe(look);
});
it("comes past every face when you keep tapping", () => {
  let look = pick("Sam", 60);
  const seen = new Set<number>();
  for (let taps = 0; taps < LOOKS; taps++) seen.add((look = nextLook(look)));
  expect(seen.size).toBe(LOOKS);
});
