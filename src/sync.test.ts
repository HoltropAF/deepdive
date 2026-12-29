import { expect, test } from "vitest";
import { cleanDive } from "./dives";
import { keyOf, markOf, plan, type Base, type Item, type Row } from "./sync";

const dive = (id: string, note: string, changed = 1): Item => ({ kind: "dive", id, data: { ...cleanDive({ id, date: "2026-01-01", note, changed })! } });
const row = (item: Item, deleted = false): Row => ({ ...item, data: deleted ? {} : item.data, deleted });
const base = (...items: Item[]): Base => Object.fromEntries(items.map((one) => [keyOf(one), markOf(one)]));
const what = (local: Item[], before: Base, rows: Row[]) => {
  const { take, drop, send } = plan(local, before, rows);
  return { take: take.map((one) => one.data.note), drop: drop.map((one) => one.id), send: send.map((one) => (one.deleted ? `delete ${one.id}` : one.data.note)) };
};
const nothing = { take: [], drop: [], send: [] };
const [a, a2, a3] = [dive("a", "one"), dive("a", "two", 2), dive("a", "three", 3)];

test("the first time both sides are joined", () => {
  expect(what([a], {}, [row(dive("b", "there"))])).toEqual({ ...nothing, take: ["there"], send: ["one"] });
  expect(what([a], {}, [row(a2)])).toEqual({ ...nothing, take: ["two"] });
  expect(what([a2], {}, [row(a)])).toEqual({ ...nothing, send: ["two"] });
});
test("nothing changed, nothing to do, also when the fields come back in another order", () => {
  expect(what([a], base(a), [row({ ...a, data: Object.fromEntries(Object.entries(a.data).reverse()) })])).toEqual(nothing);
});
test("a change or a deletion goes to the other side", () => {
  expect(what([a2], base(a), [row(a)])).toEqual({ ...nothing, send: ["two"] });
  expect(what([a], base(a), [row(a2)])).toEqual({ ...nothing, take: ["two"] });
  expect(what([], base(a), [row(a)])).toEqual({ ...nothing, send: ["delete a"] });
  expect(what([a], base(a), [row(a, true)])).toEqual({ ...nothing, drop: ["a"] });
});
test("changed on both sides: the last one counts, and a dive wins from its deletion", () => {
  expect(what([a2], base(a), [row(a3)])).toEqual({ ...nothing, take: ["three"] });
  expect(what([a3], base(a), [row(a2)])).toEqual({ ...nothing, send: ["three"] });
  expect(what([a2], base(a), [row(a, true)])).toEqual({ ...nothing, send: ["two"] });
  expect(what([], base(a), [row(a2)])).toEqual({ ...nothing, take: ["two"] });
});
test("a deleted dive that comes back with Undo comes back everywhere", () => {
  expect(what([a], { "dive/a": "" }, [row(a, true)])).toEqual({ ...nothing, send: ["one"] });
});
test("an empty answer never deletes anything", () => {
  expect(what([a], base(a), [])).toEqual({ ...nothing, send: ["one"] });
  expect(what([], base(a), [])).toEqual(nothing);
});
test("a device that lost its log gets it back instead of deleting it", () => {
  expect(what([], {}, [row(a)])).toEqual({ ...nothing, take: ["one"] });
});
test("what this version can't read is left alone", () => {
  expect(what([a], base(a), [{ kind: "dive", id: "a", data: { odd: 1 }, deleted: false }])).toEqual(nothing);
});
