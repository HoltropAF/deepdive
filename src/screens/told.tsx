// What a dive has to tell, as quiet lists: on the screens of DiveStory, and on the first page of the logbook in DiveSheet.
import { spellStop, stopsMade } from "../ascent";
import { Icon, type IconName } from "../components/Icon";
import { titleOf, type Dive } from "../dives";
import type { Log } from "../useLog";
import { REFRESHER, trainedName, trainedOn } from "../training";
import { firstAlone, lookOf, type Drawn } from "./words";

export type Line = [icon: IconName, name: string, value: string | undefined | false, open?: () => void];
export const tells = (lines: Line[]) => lines.some(([, , value]) => value);
export const Told = ({ lines }: { lines: Line[] }) => <dl className="lines-list">{lines.filter(([, , value]) => value).map(([icon, name, value, open]) => <div className="line" key={name}><div className="cell"><Icon name={icon} size={21} /><dt>{name}</dt><dd>{open ? <button type="button" onClick={open}>{value} ›</button> : value}</dd></div></div>)}</dl>;

// One stop is a safety stop. More of them each get a line, the deepest first.
export const stopLines = (dive: Dive): Line[] => { const made = stopsMade(dive); return made.map((one, index) => ["done", made.length > 1 ? `Stop ${index + 1}` : "Safety stop", dive.stops?.length ? spellStop(one) : "made"]); };

export function linesOf(log: Log, dive: Dive, openGroup: (id: string) => void): Record<"start" | "weather" | "water" | "gear", Line[]> {
  const group = log.groups.find((one) => one.id === dive.group);
  const mates = group ? log.dives.filter((one) => one.group === group.id).reverse() : [];
  const chosen = (field: Drawn, name: string, icon: IconName): Line => { const look = lookOf(field, dive[field]); return [look?.icon || icon, name, look?.label]; };
  const used = dive.airIn !== undefined && dive.airOut !== undefined && dive.airIn > dive.airOut ? dive.airIn - dive.airOut : 0;
  return {
    start: [["globe", "Country or area", dive.area !== titleOf(dive) && dive.area], [group?.kind || "trip", "Part of", group && `${group.name}, ${mates.findIndex((one) => one.id === dive.id) + 1} of ${mates.length}`, () => openGroup(group!.id)], ["school", "School", dive.school !== titleOf(dive) && dive.school], ["buddy", "Buddy", dive.buddy], ["course", trainedOn(dive) === REFRESHER ? "Refresher" : "Module", trainedName(trainedOn(dive))], ["guide", "Guide", firstAlone(log.dives, dive) ? "without, for the first time" : lookOf("led", dive.led)?.label]],
    weather: [["clock", "Started at", dive.time], chosen("entry", "Went in from", "boat"), ["moon", "Night dive", Boolean(dive.night) && "yes"], chosen("weather", "Weather", "partly"), chosen("waves", "Waves", "water1"), chosen("swell", "Swell", "water1")],
    water: [chosen("current", "Current", "wave"), chosen("sight", "Visibility", "high"), ["search", "Could see", dive.vis !== undefined && `${dive.vis} m`], ["warm", "Water", dive.temp !== undefined && `${dive.temp} °C`]],
    gear: [["suit", "Suit", dive.suit === "none" ? "no suit" : dive.suit], ["tank", "Tank", dive.tank], ["weight", "Weights", dive.weight], ["plus", "Other gear", dive.gear], ["gauge", "Air", (dive.airIn !== undefined || dive.airOut !== undefined) && `${dive.airIn ?? "?"} → ${dive.airOut ?? "?"} bar`], ["wave", "Used", used > 0 && `${used} bar`]],
  };
}
