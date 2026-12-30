// The end of a dive: your logbook, with a page for what you found, and one for the badges you earned that day.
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
import { stampsOf } from "../stamps";
import { Face } from "./Face";
import { Icon } from "./Icon";
import { Mark } from "./Mark";
import { PhotoStrip } from "./Photos";
import { linesOf, stopLines, tells, Told } from "../screens/told";
import { PlaceStamp, Stamp } from "./Stamp";
import { stopsMade, wayUp } from "../ascent";
import { useTabSwipe } from "./useTabSwipe";

type Patch = { name: string; mark: string; under?: string; how: string };
export function pageOf(log: Log, dive: Dive) {
  const group = log.groups.find((one) => one.id === dive.group);
  const place = group ? undefined : stampsOf(log.dives).find((one) => plain(one.area) === plain(dive.area));
  const trips = new Map(log.groups.map((one) => [one.id, one.name]));
  const { badges, medals } = earnedOn(log.dives, dive, log.sightings, trips);
  const patches: Patch[] = [
    ...badges.map(({ name, mark, how }) => ({ name, mark, how })),
    ...medals.map(({ name, mark, at, steps, unit }) => ({ name, mark, under: metals[at], how: `With this dive you reached ${steps[at]} ${unit[steps[at] === 1 ? 0 : 1]}` })),
    ...secretsOf(log.dives, [], log.profile.birthday || "").filter((one) => one.dive?.id === dive.id).map(({ name, animal, how }) => ({ name, mark: animal, under: "Secret", how })),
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
  // Every stop you made is a step in the line.
  const deep = dive.depth || 12, steps = stopsMade(dive).filter((one) => one.depth < deep - 1).map((one) => 6 + (low - 6) * Math.min(0.85, one.depth / deep));
  const up = steps.length ? wayUp([140, low], [280, 6], steps) : [[168, low - 4, 188, low - 12, 214, 6, 280, 6].slice(0, 2).concat([214, 6, 280, 6])];
  const line = known && <svg className="line" viewBox="0 0 280 58" preserveAspectRatio="none" aria-hidden="true"><path d={`M0 6C40 6 44 ${low} 96 ${low}${up.map((curve) => `C${curve.join(" ")}`).join("")}`} fill="none" strokeWidth="2.600" vectorEffect="non-scaling-stroke" /><path className="top" d="M0 6H280" strokeDasharray="3 5" vectorEffect="non-scaling-stroke" /></svg>;
  const told = <>{dive.depth !== undefined && <b>{dive.depth} m</b>}{dive.minutes !== undefined && <small>{spellTime(dive.minutes)}</small>}</>;
  if (!found.length) return <div className="mini-dive">{line}{told}</div>;
  return <Scene className="page-scene" place={placeOf([dive], group)} tall={backdropOf(dive, group)} crop="0 150 384 244" lights={hasLights(dive)}>{line}{shown.map(({ name, x, y, wide }) => <span key={name} style={{ left: `${x}%`, top: `${y}%`, width: `${wide}%` }}><Animal name={name} /></span>)}{told}</Scene>;
};

const pages = [["dive", "Dive"], ["found", "Found"], ["medal", "Badges"]] as const;
// Your logbook lies on the table and opens when you get there. The tabs on its side turn the page, and so does a swipe.
// With lines it also has a first page with everything about the dive, for who opens a dive straight into the logbook.
export function LogPage({ log, dive, edit, show, lines }: { log: Log; dive: Dive; edit: () => void; show: (animal: string) => void; lines?: ReturnType<typeof linesOf> }) {
  const tabs = lines ? pages : pages.slice(1), last = tabs.length - 1, wait = lines ? 250 : 650;
  const { group, place, patches, next } = pageOf(log, dive);
  // The page you are on, and the one that is still turning.
  const [{ page, from }, setAt] = useState<{ page: number; from?: number }>({ page: 0 });
  const turn = (to: (now: number) => number) => setAt((now) => { const next = Math.min(last, Math.max(0, to(now.page))); return next === now.page ? now : { page: next, from: moves() ? now.page : undefined }; });
  const [all, setAll] = useState(false);
  const [shut, setShut] = useState(moves);
  const book = useRef<HTMLDivElement>(null);
  const swipe = useTabSwipe((by) => turn((now) => now + by));
  useEffect(() => {
    if (!shut || !book.current) return;
    let timer = 0;
    const eye = new IntersectionObserver(([seen]) => { window.clearTimeout(timer); if (seen.isIntersecting) timer = window.setTimeout(() => setShut(false), wait); }, { threshold: 0.5 });
    eye.observe(book.current);
    return () => { eye.disconnect(); window.clearTimeout(timer); };
  }, [shut, wait]);
  const photos = usePhotos(dive.photos);
  const found = foundOn(log.dives, dive, log.sightings, log.groups);
  const six = highlights(found);
  const number = log.numbers.get(dive.id);
  const mates = log.dives.filter((one) => one.group === group?.id).sort(byDate);
  const places = stampsOf(log.dives).sort((a, b) => b.count - a.count);
  const here = places.find((one) => plain(one.area) === plain(dive.area))?.area;
  const stamp = group ? <Stamp group={group} dives={mates} /> : place && <PlaceStamp {...place} />;
  const title = <p>{number && <b>Dive {number}</b>}<span>{titleOf(dive)}</span><small>{spellDate(dive.date)}{dive.example && " · example"}</small></p>;
  const room = !dive.note && <button type="button" className="page-room" onClick={edit}>Room for your story. Tap to write…</button>;
  const big = (value: number | undefined, unit: string, name: string) => value !== undefined && <p><b>{value}</b> {unit}<small>{name}</small></p>;
  const leaf = (index: number) => { const shown = tabs[index][1]; return (
      <>
        {shown === "Dive" && lines && <>
          {title}
          {stamp}
          <div className="page-numbers">{big(dive.depth, "m", "deepest")}{big(dive.minutes, "min", "under water")}{dive.feel && <Face feel={dive.feel} size={54} quiet />}</div>
          {dive.note && <p className="page-story">{dive.note}</p>}
          {room}
          <PhotoStrip names={dive.photos} />
          {tells(lines.start) && <Told lines={lines.start} />}
          {tells([...lines.weather, ...lines.water]) && <><h4>Above and below</h4><Told lines={[...lines.weather, ...lines.water]} /></>}
          {(tells(lines.gear) || dive.stop) && <><h4>Gear and air</h4><Told lines={[...lines.gear, ...stopLines(dive)]} /></>}
          {dive.skills.length > 0 && <><h4>Learned on this dive</h4><ul className="skills">{dive.skills.map((name) => <li key={name}><Icon name="done" size={15} />{name}</li>)}</ul></>}
        </>}
        {shown === "Found" && <>
          {title}
          {stamp}
          <Line dive={dive} most={Math.max(...log.dives.map((one) => one.depth || 0))} found={six} group={group} />
          {found.length > 0 && <div className="page-found">{(all ? [...six, ...found.filter((one) => !six.some((other) => other.name === one.name)).map((one) => ({ ...one, why: one.time === 1 ? "First time" : one.time ? spellNth(one.time) : "" }))] : six).map(({ name, latin, species, time, why }) => (
            <button type="button" key={name} onClick={() => show(name)}><Animal name={name} /><span><b>{name}</b>{latin && (species ? <i>{latin}</i> : <small>{latin}</small>)}</span><span className="why">{time === 1 && <strong>new</strong>}{why && why !== "First time" && <small>{why}</small>}</span></button>
          ))}{found.length > six.length && <button type="button" className="rest" onClick={() => setAll(!all)}>{all ? "Only the highlights" : `All ${found.length} animals`}</button>}</div>}
          {!lines && photos.length > 0 && <div className="page-photos">{photos.map((photo) => <span className="taped" key={photo.data}><img src={photo.data} alt="" /></span>)}</div>}
          {!lines && room}
        </>}
        {shown === "Badges" && <>
          <h3>{patches.length ? "Earned on this dive" : "No badges on this dive"}</h3>
          {patches.length > 0 && <ul className="patches">{patches.map(({ name, mark, under, how }) => <li key={name} data-metal={under}><span><Mark of={mark} /></span><div><b>{name}</b><small>{how}</small>{under && <small><strong>{under}</strong></small>}</div></li>)}</ul>}
          {next && <p className="page-next">Next one up: <b>{next.left} more {next.unit[next.left === 1 ? 0 : 1]}</b> for {metals[next.at + 1].toLowerCase()} in {next.name.toLowerCase()}.</p>}
          {places.length > 0 && <><h4>Where you dived</h4><dl className="page-places">{places.map(({ area, count }) => <div key={area} data-here={area === here || undefined}><dt>{area}</dt><dd>{count} {count === 1 ? "dive" : "dives"}</dd></div>)}</dl></>}
        </>}
      </>
  ); };
  return (
    <div className="log-book" ref={book} data-shut={shut || undefined} {...swipe}>
      <div className="book-tabs" role="tablist" aria-label="Pages of your logbook">{tabs.map(([icon, name], index) => <button type="button" role="tab" key={name} aria-selected={page === index} onClick={() => turn(() => index)}><Icon name={icon} size={17} />{name}</button>)}</div>
      <div className="log-page" role="tabpanel" aria-label={tabs[page][1]}>{leaf(from !== undefined && from > page ? from : page)}</div>
      {from !== undefined && <div className="log-page turning" key={`${from} ${page}`} data-back={from > page || undefined} aria-hidden="true" inert onAnimationEnd={() => setAt({ page })}>{leaf(Math.min(from, page))}</div>}
      <button type="button" className="cover" aria-hidden={!shut} tabIndex={shut ? 0 : -1} onClick={() => setShut(false)}><img src={puffer} alt="" /><b>Logbook</b><span>{titleOf(dive)}<small>{number && `Dive ${number} · `}{spellDate(dive.date)}</small></span></button>
    </div>
  );
}
