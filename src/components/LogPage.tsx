// The end of a dive: its page in your logbook, with the stamp pressed on it and the badges you earned that day sewn on.
import { useState } from "react";
import { earnedOn, medalsOf, metals } from "../badges";
import { spellDate, spellTime, titleOf, type Dive, type Group } from "../dives";
import { foundOn, inPicture, spellNth, type Found } from "../found";
import { usePhotos } from "../photos";
import { plain } from "../names";
import { backdropOf, hasLights, placeOf } from "../scenes/places";
import { Scene } from "../scenes/Scene";
import { secretsOf } from "../secrets";
import type { Log } from "../useLog";
import { Animal } from "./Bits";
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

// The line of the dive, as deep as it was compared with your deepest. On paper, or in the picture of the place.
const Line = ({ dive, most, found, group }: { dive: Dive; most: number; found: Found[]; group?: Group }) => {
  const known = dive.depth !== undefined || dive.minutes !== undefined, shown = inPicture(found);
  if (!known && !found.length) return null;
  const low = 14 + 36 * ((dive.depth || most * 0.6) / Math.max(most, 1));
  const line = known && <svg className="line" viewBox="0 0 280 58" preserveAspectRatio="none" aria-hidden="true"><path d={`M0 6C40 6 44 ${low} 96 ${low}S168 ${low - 4} 188 ${low - 12}S214 ${dive.stop ? "20 226 20H246C258 20 258 6 280 6" : "6 280 6"}`} fill="none" strokeWidth="2.600" vectorEffect="non-scaling-stroke" /><path className="top" d="M0 6H280" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" /></svg>;
  const told = <>{dive.depth !== undefined && <b>{dive.depth} m</b>}{dive.minutes !== undefined && <small>{spellTime(dive.minutes)}</small>}</>;
  if (!found.length) return <div className="mini-dive">{line}{told}</div>;
  return <Scene className="page-scene" place={placeOf([dive], group)} tall={backdropOf(dive, group)} crop="0 150 384 244" lights={hasLights(dive)}>{line}{shown.map(({ name, x, y, wide }) => <span key={name} style={{ left: `${x}%`, top: `${y}%`, width: `${wide}%` }}><Animal name={name} /></span>)}{told}</Scene>;
};

export function LogPage({ log, dive, edit, open }: { log: Log; dive: Dive; edit: () => void; open: (animal: string) => void }) {
  const { group, place, patches, next } = pageOf(log, dive);
  const [chosen, setChosen] = useState("");
  const [all, setAll] = useState(false);
  const photos = usePhotos(dive.photos);
  const found = foundOn(log.dives, dive, log.sightings, log.groups);
  const patch = patches.find((one) => one.name === chosen);
  const number = log.numbers.get(dive.id);
  return (
    <div className="log-page">
      <p>{number && <b>Dive {number}</b>}<span>{titleOf(dive)}</span><small>{spellDate(dive.date)}</small></p>
      {group ? <Stamp group={group} dives={log.dives.filter((one) => one.group === group.id)} /> : place && <PlaceStamp {...place} />}
      <Line dive={dive} most={Math.max(...log.dives.map((one) => one.depth || 0))} found={found} group={group} />
      {found.length > 0 && <div className="page-found">{found.slice(0, all || found.length < 8 ? undefined : 6).map(({ name, latin, species, time }) => (
        <button type="button" key={name} onClick={() => open(name)}><Animal name={name} /><span><b>{name}</b>{latin && (species ? <i>{latin}</i> : <small>{latin}</small>)}</span>{time === 1 ? <strong>new</strong> : time && <small>{spellNth(time)}</small>}</button>
      ))}{!all && found.length > 7 && <button type="button" className="rest" onClick={() => setAll(true)}>And {found.length - 6} more</button>}</div>}
      {photos.length > 0 && <div className="page-photos">{photos.map((photo) => <span className="taped" key={photo.data}><img src={photo.data} alt="" /></span>)}</div>}
      {!dive.note && <button type="button" className="page-room" onClick={edit}>Room for your story. Tap to write…</button>}
      {patches.length > 0 && <><h3>Earned on this dive</h3><div className="patches">{patches.map(({ name, animal, under }) => <button type="button" key={name} data-metal={under} onClick={() => setChosen(name)}><span><Animal name={animal} /></span><b>{name}</b>{under && <small>{under}</small>}</button>)}</div></>}
      {next && <p className="page-next">Next one up: <b>{next.left} more {next.unit[next.left === 1 ? 0 : 1]}</b> for {metals[next.at + 1].toLowerCase()} in {next.name.toLowerCase()}.</p>}
      {patch && <Popup title={patch.name} onClose={() => setChosen("")} className="badge-card"><span className="medal" data-metal={patch.under}><Animal name={patch.animal} /></span><p>{patch.how}.</p><button type="button" className="plain" onClick={() => setChosen("")}>Close</button></Popup>}
    </div>
  );
}
