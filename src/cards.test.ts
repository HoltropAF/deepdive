import { expect, it } from "vitest";
import { cleanCards, isPassing, linkOf, mergeCards, peopleOf, type Card } from "./cards";
import { cleanDive } from "./dives";
import { choicesOf, find, shelf } from "./library";
import { cleanProfile } from "./settings";
import { markOf, plan, type Item } from "./sync";

const card = (name: string, changed: number, more: Partial<Card> = {}): Card => ({ kind: "school", name, changed, ...more });
it("keeps one card for a name, and the last word on it", () => {
  expect(mergeCards([card("Blue Bay", 1, { note: "old" })], [card("blue bay", 2, { note: "new" })])).toEqual([card("blue bay", 2, { note: "new" })]);
  expect(mergeCards([card("Blue Bay", 3, { gone: true })], [card("Blue Bay", 2, { note: "back?" })])[0].gone).toBe(true);
  expect(cleanCards([{ kind: "school", name: " Reef ", note: 3, look: -1, again: "yes" }, { kind: "x", name: "a" }, 4])).toEqual([card("Reef", 0)]);
  expect(cleanProfile({ cards: [card("Reef", 1, { site: "reef.example" })] }).cards).toHaveLength(1);
});
it("only opens real web addresses", () => {
  expect(linkOf("reef.example/dive")).toBe("https://reef.example/dive");
  expect(["javascript:alert(1)", "data:text/html,x", "just words", ""].map(linkOf)).toEqual(["", "", "", ""]);
});
it("knows a buddy from a passer-by", () => {
  expect(peopleOf("Sam and Noor, Robin")).toEqual(["Sam", "Noor", "Robin"]);
  expect(["A group", "Groep", "Someone I don’t know", "Sam"].map((name) => isPassing(name))).toEqual([true, true, true, false]);
  expect(isPassing("A group", { kind: "buddy", name: "A group", changed: 1, passing: false })).toBe(false);
});
it("fills the shelves from the dives, with the cards", () => {
  const dives = [cleanDive({ id: "b", date: "2026-02-01", school: "Blue Bay", area: "Curaçao" })!, cleanDive({ id: "a", date: "2026-01-01", school: "BLUE BAY", area: "Bonaire" })!];
  const list = shelf("school", dives, [card("blue bay", 1, { note: "nice" }), card("Later", 1), card("Gone", 1, { gone: true })]);
  expect(list.map((one) => [one.name, one.dives.length, one.card?.note])).toEqual([["Blue Bay", 2, "nice"], ["Later", 0, undefined]]);
  expect(find(list, "curacao", {}, "often").map((one) => one.name)).toEqual(["Blue Bay"]);
  expect(find(list, "", { extra: "Not dived yet" }, "name").map((one) => one.name)).toEqual(["Later"]);
  expect(choicesOf(list, "extra", {})).toEqual([["Not dived yet", 1], ["With a note", 1]]);
});
it("brings notes from two devices together", () => {
  const me = (cards: Card[]): Item => ({ kind: "profile", id: "me", data: cleanProfile({ name: "Robin", cards }) as unknown as Record<string, unknown> });
  const before = me([]), here = me([card("Here", 1)]), there = me([card("There", 2)]);
  const { take, send } = plan([here], { "profile/me": markOf(before) }, [{ ...there, deleted: false }]);
  expect((take[0].data.cards as Card[]).map((one) => one.name)).toEqual(["Here", "There"]);
  expect(send[0].data).toEqual(take[0].data);
});
