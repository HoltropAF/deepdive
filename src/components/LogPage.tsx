// The end of a dive: your logbook, with a page for what you found, the badges you earned that day, and your stamps.
import { useEffect, useRef, useState } from "react";
import puffer from "../assets/logo/puffer.svg?url";
import { earnedOn, medalsOf, metals } from "../badges";
import { byDate, spellDate, spellTime, titleOf, type Dive, type Group } from "../dives";
import { foundOn, highlights, inPicture, spellNth, type Found } from "../found";
import { usePhotos } from "../photos";
import { plain } from "../names";
import { backdropOf, hasLights, placeOf } from "../scenes/places";
import { Scene } from "../scenes/Scene";
import { secretsOf } from "../secrets";
import { moves } from "../settings";
import type { Log } from "../useLog";
import { Animal } from "./Bits";
import { stampsOf } from "./Places";
import { Icon } from "./Icon";
import { PlaceStamp, Stamp } from "./Stamp";
import { useTabSwipe } from "./useTabSwipe";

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
  // The medal that is nearest now.
  const next = medalsOf(log.dives, log.sightings, trips).filter((one) => one.count > 0 && one.at < metals.length - 1).map((one) => ({ ...one, left: one.steps[one.at + 1] - one.count })).sort((a, b) => a.left / a.steps[a.at + 1] - b.left / b.steps[b.at + 1])[0];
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

const tabs = [["found", "Found"], ["medal", "Badges"], ["stamp", "Stamps"]] as const;
// Your logbook lies on the table and opens when you get there. The tabs on its side turn the page, and so does a swipe.
export function LogPage({ log, dive, edit, open }: { log: Log; dive: Dive; edit: () => void; open: (animal: string) => void }) {
  const { group, place, patches, next } = pageOf(log, dive);
  // The page you are on, and the one that is still turning.
  const [{ page, from }, setAt] = useState<{ page: number; from?: number }>({ page: 0 });
  const turn = (to: (now: number) => number) => setAt((now) => { const next = Math.min(2, Math.max(0, to(now.page))); return next === now.page ? now : { page: next, from: moves() ? now.page : undefined }; });
  const [all, setAll] = useState(false);
  const [shut, setShut] = useState(moves);
  const book = useRef<HTMLDivElement>(null);
  const swipe = useTabSwipe((by) => turn((now) => now + by));
  useEffect(() => {
    if (!shut || !book.current) return;
    let wait = 0;
    const eye = new IntersectionObserver(([seen]) => { window.clearTimeout(wait); if (seen.isIntersecting) wait = window.setTimeout(() => setShut(false), 650); }, { threshold: 0.5 });
    eye.observe(book.current);
    return () => { eye.disconnect(); window.clearTimeout(wait); };
  }, [shut]);
  const photos = usePhotos(dive.photos);
  const found = foundOn(log.dives, dive, log.sightings, log.groups);
  const six = highlights(found);
  const number = log.numbers.get(dive.id);
  const mates = log.dives.filter((one) => one.group === group?.id).sort(byDate);
  const others = stampsOf(log.dives).filter((one) => group || one.area !== place?.area);
  const stamp = group ? <Stamp group={group} dives={mates} /> : place && <PlaceStamp {...place} />;
  const leaf = (shown: number) => (
      <>
        {shown === 0 && <>
          <p>{number && <b>Dive {number}</b>}<span>{titleOf(dive)}</span><small>{spellDate(dive.date)}</small></p>
          {stamp}
          <Line dive={dive} most={Math.max(...log.dives.map((one) => one.depth || 0))} found={six} group={group} />
          {found.length > 0 && <div className="page-found">{(all ? [...six, ...found.filter((one) => !six.some((other) => other.name === one.name)).map((one) => ({ ...one, why: one.time === 1 ? "First time" : one.time ? spellNth(one.time) : "" }))] : six).map(({ name, latin, species, time, why }) => (
            <button type="button" key={name} onClick={() => open(name)}><Animal name={name} /><span><b>{name}</b>{latin && (species ? <i>{latin}</i> : <small>{latin}</small>)}</span><span className="why">{time === 1 && <strong>new</strong>}{why && why !== "First time" && <small>{why}</small>}</span></button>
          ))}{found.length > six.length && <button type="button" className="rest" onClick={() => setAll(!all)}>{all ? "Only the highlights" : `All ${found.length} animals`}</button>}</div>}
          {photos.length > 0 && <div className="page-photos">{photos.map((photo) => <span className="taped" key={photo.data}><img src={photo.data} alt="" /></span>)}</div>}
          {!dive.note && <button type="button" className="page-room" onClick={edit}>Room for your story. Tap to write…</button>}
        </>}
        {shown === 1 && <>
          <h3>{patches.length ? "Earned on this dive" : "No badges on this dive"}</h3>
          {patches.length > 0 && <ul className="patches">{patches.map(({ name, animal, under, how }) => <li key={name} data-metal={under}><span><Animal name={animal} /></span><div><b>{name}</b><small>{how}</small>{under && <small><strong>{under}</strong></small>}</div></li>)}</ul>}
          {next && <p className="page-next">Next one up: <b>{next.left} more {next.unit[next.left === 1 ? 0 : 1]}</b> for {metals[next.at + 1].toLowerCase()} in {next.name.toLowerCase()}.</p>}
        </>}
        {shown === 2 && <>
          <h3>{group?.name || place?.area || "No stamp yet"}</h3>
          <small className="under">{group ? `Dive ${mates.findIndex((one) => one.id === dive.id) + 1} of ${mates.length} ${group.kind === "course" ? "on this course" : group.kind === "trip" ? "on this trip" : "with this school"}` : place ? `${place.count} ${place.count === 1 ? "dive" : "dives"} here so far` : "Fill in the country or area, and this dive gets its stamp."}</small>
          {stamp && <div className="big-stamp">{stamp}</div>}
          {others.length > 0 && <><h4>{group || !place ? "Where you dived" : "Where else you dived"}</h4><div className="more-stamps">{others.map((one) => <PlaceStamp key={one.area} {...one} />)}</div></>}
        </>}
      </>
  );
  return (
    <div className="log-book" ref={book} data-shut={shut || undefined} {...swipe}>
      <div className="book-tabs" role="tablist" aria-label="Pages of your logbook">{tabs.map(([icon, name], index) => <button type="button" role="tab" key={name} aria-selected={page === index} onClick={() => turn(() => index)}><Icon name={icon} size={17} />{name}</button>)}</div>
      <div className="log-page" role="tabpanel" aria-label={tabs[page][1]}>{leaf(from !== undefined && from > page ? from : page)}</div>
      {from !== undefined && <div className="log-page turning" key={`${from} ${page}`} data-back={from > page || undefined} aria-hidden="true" inert onAnimationEnd={() => setAt({ page })}>{leaf(Math.min(from, page))}</div>}
      <button type="button" className="cover" aria-hidden={!shut} tabIndex={shut ? 0 : -1} onClick={() => setShut(false)}><img src={puffer} alt="" /><b>Logbook</b><span>{titleOf(dive)}<small>{number && `Dive ${number} · `}{spellDate(dive.date)}</small></span></button>
    </div>
  );
}
