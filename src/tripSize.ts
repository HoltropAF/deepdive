// How large the trips are. Settings says how they start, and the button in Logs changes it for as long as the app is open.
import { read, write } from "./storage";

let now: boolean | undefined;
export const startsSmall = () => read("dd-small-trips", false);
export const smallTrips = () => now ?? startsSmall();
export const showTrips = (small: boolean) => { now = small; };
export const startTrips = (small: boolean) => { write("dd-small-trips", small); now = undefined; };
