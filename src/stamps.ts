import { countBy, type Dive } from "./dives";
import { knownNames, settle } from "./names";

// A place keeps its stamp, so shape and ink follow the order in which you first went. The dives come newest first.
export const stampsOf = (dives: Dive[]) => countBy([...dives].reverse(), (dive) => (dive.area ? settle(dive.area, knownNames(dives, [], "area")) : "")).map(([area, count], index) => ({ area, count, index }));
