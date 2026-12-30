import { expect, it } from "vitest";
import { cleanDive } from "./dives";
import { whereOn } from "./stamps";

const dive = (id: string, date: string, place: string, area: string) => cleanDive({ id, date, place, area })!;
it("says where this dive was, and not where you went later or elsewhere", () => {
  const all = [dive("d", "2026-04-01", "House reef", "Curaçao"), dive("c", "2026-03-01", "White wall", "Thailand"), dive("b", "2026-02-01", "Coral corner", "Curaçao"), dive("a", "2026-01-01", "House reef", "Egypt")];
  expect(whereOn(all, all[2])).toEqual([{ name: "Coral corner", time: 1 }, { name: "Curaçao", time: 1 }]);
  expect(whereOn(all, all[0])).toEqual([{ name: "House reef", time: 1 }, { name: "Curaçao", time: 2 }]);
  expect(whereOn(all, dive("e", "2026-05-01", "", ""))).toEqual([]);
});
