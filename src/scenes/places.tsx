// Which place belongs to a dive. It depends on the name of the site, the animals, what you practised and how you got in.
import { isWreck } from "../badges";
import { titleOf, type Dive, type Group } from "../dives";
import { isLight } from "../wildlife";
import { Arch } from "./Arch";
import { Channel } from "./Channel";
import { Garden } from "./Garden";
import { Lesson } from "./Lesson";
import { Meadow } from "./Meadow";
import { Night } from "./Night";
import { Pier } from "./Pier";
import { Rock } from "./Rock";
import { Sand } from "./Sand";
import { Ship } from "./Ship";
import { Shore } from "./Shore";
import { Slope } from "./Slope";
import { Wall } from "./Wall";

export type Place = "wreck" | "night" | "pier" | "sand" | "reef";
export const hasLights = (dive: Dive) => dive.animals.some(isLight);
export function placeOf(dives: Dive[], group?: Group): Place {
  if (dives.some(isWreck)) return "wreck";
  if (dives.some((dive) => dive.night)) return "night";
  if (dives.some((dive) => /pier|jetty/i.test(dive.place))) return "pier";
  return group?.kind === "course" ? "sand" : "reef";
}
// What a group is remembered for, in a few words.
export function highlight(dives: Dive[], first?: Dive): string {
  if (first && dives.includes(first)) return "where it all started";
  const wreck = dives.find(isWreck);
  if (wreck) return titleOf(wreck).split(",")[0];
  if (dives.some(hasLights)) return "the night of the ostracods";
  const always = dives.length > 1 && dives[0].animals.find((name) => dives.every((dive) => dive.animals.some((one) => one.toLowerCase() === name.toLowerCase())));
  if (always) return `${always.toLowerCase()} on every dive`;
  return dives.find((dive) => dive.feel === "great" && dive.place)?.place.split(",")[0] || "";
}

const places: Array<[RegExp, () => React.ReactNode]> = [
  [/\bwall\b|drop.?off/i, Wall], [/\bsand/i, () => <Sand eels={false} />], [/coral|garden/i, Garden], [/cave|cavern|arch\b|tunnel|secret|hole|chimney|canyon/i, Arch], [/point|rock|pinnacle|mount|stone/i, Rock],
];
const reefs = [Garden, Rock, Arch, Wall];

// What you practised says where a lesson was.
const lessons: Array<[RegExp, () => React.ReactNode]> = [[/marker buoy/i, Meadow], [/at the surface|towing/i, Shore], [/compass/i, Channel]];
const pick = (from: Array<() => React.ReactNode>, id: string) => from[[...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7) % from.length];

export function backdropOf(dive: Dive, group?: Group): React.ReactNode {
  const place = placeOf([dive], group);
  if (place === "wreck") return <Ship />;
  if (place === "night") return <Night lights={hasLights(dive)} />;
  if (place === "pier") return <Pier />;
  const Named = places.find(([words]) => words.test(dive.place))?.[1];
  const Learned = lessons.find(([words]) => dive.skills.some((skill) => words.test(skill)))?.[1] || (dive.skills.length ? Lesson : pick([Lesson, Meadow, Shore, Channel], dive.id));
  const Drawing = dive.animals.some((name) => /garden eel/i.test(name)) ? () => <Sand eels /> : Named || (place === "sand" ? Learned : (dive.entry || group?.entry) === "shore" ? Slope : pick(reefs, dive.id));
  return <Drawing key={dive.id} />;
}
