import { byDate, countBy, type Dive } from "./dives";
import { knownNames, plain, settle } from "./names";

// A place keeps its stamp, so shape and ink follow the order in which you first went. The dives come newest first.
export const stampsOf = (dives: Dive[]) => countBy([...dives].reverse(), (dive) => (dive.area ? settle(dive.area, knownNames(dives, [], "area")) : "")).map(([area, count], index) => ({ area, count, index }));

// Where one dive was: the dive site and the area, and which dive there it was. Later dives do not count.
export function whereOn(dives: Dive[], dive: Dive) {
  const sofar = [...dives].sort(byDate), until = sofar.slice(0, sofar.findIndex((one) => one.id === dive.id) + 1);
  const names = [dive.place, dive.area].filter((name, index, all) => plain(name) && (index === 0 || plain(name) !== plain(all[0])));
  return names.map((name) => ({ name, time: until.filter((one) => plain(name === dive.place ? one.place : one.area) === plain(name) && (name !== dive.place || plain(one.area) === plain(dive.area))).length }));
}
