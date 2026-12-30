// The end of a dive: its page in your logbook, with the stamp pressed on it and the badges you earned that day sewn on.
import { useState } from "react";
import { earnedOn, medalsOf, metals } from "../badges";
import { spellDate, spellTime, titleOf, type Dive } from "../dives";
import { usePhotos } from "../photos";
import { feelings } from "../screens/words";
import { plain } from "../names";
import { secretsOf } from "../secrets";
import type { Log } from "../useLog";
import { Animal } from "./Bits";
import { Face } from "./Face";
import { stampsOf } from "./Places";
import { Popup } from "./Popup";
import { PlaceStamp, Stamp } from "./Stamp";

type Patch = { name: string; animal: string; under?: string; how: string };
export function pageOf(log: Log, dive: Dive) {
  const group = log.groups.find((one) => one.id === dive.group);
  const place = group ? undefined : stampsOf(log.dives).find((one) => plain(one.area) === plain(dive.area));
  const trips = new Map(log.groups.map((one) => [one.id, one.name]));
  const { badges, medals } = earnedOn(log.dives, dive, log.sightings, trips);
  const patches: Patch[] = [
    ...badges.map(({ name, animal, how }) => ({ name, animal, how })),
    ...medals.map(({ name, animal, at, steps, unit }) => ({ name, animal, under: metals[at], how: `With this dive you reached ${steps[at]} ${unit[steps[at] === 1 ? 0 : 1]}` })),
    ...secretsOf(log.dives, [], log.profile.birthday || "").filter((one) => one.dive?.id === dive.id).map(({ name, animal, how }) => ({ name, animal, under: "Secret", how })),
  ];
  // Nothing earned? Then the medal that is nearest.
  const next = patches.length ? undefined : medalsOf(log.dives, log.sightings, trips).filter((one) => one.count > 0 && one.at < metals.length - 1).map((one) => ({ ...one, left: one.steps[one.at + 1] - one.count })).sort((a, b) => a.left / a.steps[a.at + 1] - b.left / b.steps[b.at + 1])[0];
  return { group, place, patches, next };
}

// The line of the dive, as deep as it was compared with your deepest.
const Line = ({ dive, most }: { dive: Dive; most: number }) => {
  if (dive.depth === undefined && dive.minutes === undefined) return null;
  const low = 14 + 36 * ((dive.depth || most * 0.6) / Math.max(most, 1));
  return <div className="mini-dive"><svg viewBox="0 0 280 58" preserveAspectRatio="none" aria-hidden="true"><path d={`M0 6C40 6 44 ${low} 96 ${low}S168 ${low - 4} 188 ${low - 12}S214 ${dive.stop ? "20 226 20H246C258 20 258 6 280 6" : "6 280 6"}`} fill="none" stroke="#3f95a7" strokeWidth="2.600" vectorEffect="non-scaling-stroke" /><path d="M0 6H280" stroke="#0d3540" strokeOpacity=".3" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" /></svg>{dive.depth !== undefined && <b>{dive.depth} m</b>}{dive.minutes !== undefined && <small>{spellTime(dive.minutes)}</small>}</div>;
};
// One sentence of your story that fits on the page.
const quote = (note: string) => { const one = note.split(/\n+|(?<=[.!?]) +/).map((part) => part.trim()).find((part) => part.length > 8 && part.length < 90 && !part.endsWith(":")); return one || (note.length > 90 ? `${note.slice(0, 80).replace(/\s+\S*$/, "")}…` : note); };

export function LogPage({ log, dive, edit }: { log: Log; dive: Dive; edit: () => void }) {
  const { group, place, patches, next } = pageOf(log, dive);
  const [chosen, setChosen] = useState("");
  const photo = usePhotos(dive.photos)[0];
  const patch = patches.find((one) => one.name === chosen);
  const number = log.numbers.get(dive.id);
  return (
    <div className="log-page">
      <p>{number && <b>Dive {number}</b>}<span>{titleOf(dive)}</span><small>{spellDate(dive.date)}</small></p>
      {group ? <Stamp group={group} dives={log.dives.filter((one) => one.group === group.id)} /> : place && <PlaceStamp {...place} />}
      <Line dive={dive} most={Math.max(...log.dives.map((one) => one.depth || 0))} />
      {dive.animals.length > 0 && <div className="page-animals" aria-hidden="true">{dive.animals.slice(0, 10).map((name) => <Animal key={name} name={name} />)}</div>}
      {(dive.feel || dive.note || photo) && <div className="page-note">{dive.feel && <Face feel={dive.feel} size={46} quiet />}{(dive.note || dive.feel) && <p>{dive.note ? quote(dive.note) : `It was ${feelings[dive.feel]}.`}</p>}{photo && <span className="taped"><img src={photo.data} alt="" /></span>}</div>}
      {!dive.note && <button type="button" className="page-room" onClick={edit}>Room for your story. Tap to write…</button>}
      {patches.length > 0 && <><h3>Earned on this dive</h3><div className="patches">{patches.map(({ name, animal, under }) => <button type="button" key={name} data-metal={under} onClick={() => setChosen(name)}><span><Animal name={animal} /></span><b>{name}</b>{under && <small>{under}</small>}</button>)}</div></>}
      {next && <p className="page-next">Next one up: <b>{next.left} more {next.unit[next.left === 1 ? 0 : 1]}</b> for {metals[next.at + 1].toLowerCase()} in {next.name.toLowerCase()}.</p>}
      {patch && <Popup title={patch.name} onClose={() => setChosen("")} className="badge-card"><span className="medal" data-metal={patch.under}><Animal name={patch.animal} /></span><p>{patch.how}.</p><button type="button" className="plain" onClick={() => setChosen("")}>Close</button></Popup>}
    </div>
  );
}
