// The end of a dive: its page in your logbook, with the stamp pressed on it and the badges you earned that day sewn on.
import { useState } from "react";
import { earnedOn, metals } from "../badges";
import { spellDate, titleOf, type Dive } from "../dives";
import { plain } from "../names";
import { secretsOf } from "../secrets";
import type { Log } from "../useLog";
import { Animal } from "./Bits";
import { stampsOf } from "./Places";
import { Popup } from "./Popup";
import { PlaceStamp, Stamp } from "./Stamp";

// What is on the page. Without a stamp and without badges there is none.
type Patch = { name: string; animal: string; under?: string; how: string };
export function pageOf(log: Log, dive: Dive) {
  const group = log.groups.find((one) => one.id === dive.group);
  const place = group ? undefined : stampsOf(log.dives).find((one) => plain(one.area) === plain(dive.area));
  const { badges, medals } = earnedOn(log.dives, dive, log.sightings, new Map(log.groups.map((one) => [one.id, one.name])));
  const patches: Patch[] = [
    ...badges.map(({ name, animal, how }) => ({ name, animal, how })),
    ...medals.map(({ name, animal, at, steps, unit }) => ({ name, animal, under: metals[at], how: `With this dive you reached ${steps[at]} ${unit[steps[at] === 1 ? 0 : 1]}` })),
    ...secretsOf(log.dives, [], log.profile.birthday || "").filter((one) => one.dive?.id === dive.id).map(({ name, animal, how }) => ({ name, animal, under: "Secret", how })),
  ];
  return group || place || patches.length ? { group, place, patches } : undefined;
}
export function LogPage({ log, dive, page: { group, place, patches } }: { log: Log; dive: Dive; page: NonNullable<ReturnType<typeof pageOf>> }) {
  const [chosen, setChosen] = useState("");
  const patch = patches.find((one) => one.name === chosen);
  const number = log.numbers.get(dive.id);
  return (
    <div className="log-page">
      <p>{number && <b>Dive {number}</b>}<span>{titleOf(dive)}</span><small>{spellDate(dive.date)}</small></p>
      {group ? <Stamp group={group} dives={log.dives.filter((one) => one.group === group.id)} /> : place && <PlaceStamp {...place} />}
      {patches.length > 0 && <><h3>Earned on this dive</h3><div className="patches">{patches.map(({ name, animal, under }) => <button type="button" key={name} data-metal={under} onClick={() => setChosen(name)}><span><Animal name={animal} /></span><b>{name}</b>{under && <small>{under}</small>}</button>)}</div></>}
      {patch && <Popup title={patch.name} onClose={() => setChosen("")} className="badge-card"><span className="medal" data-metal={patch.under}><Animal name={patch.animal} /></span><p>{patch.how}.</p><button type="button" className="plain" onClick={() => setChosen("")}>Close</button></Popup>}
    </div>
  );
}
