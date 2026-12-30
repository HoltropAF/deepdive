// The world with a bubble for every country you dived in, and below it those countries with your dive sites.
// Open one, on the map or in the list, and the map comes closer.
import { useEffect, useRef, useState } from "react";
import world from "../assets/world.txt?raw";
import { spotOf, type Spot } from "../atlas";
import { cardId } from "../cards";
import { spellDate, type Dive } from "../dives";
import type { Order, Shelved } from "../library";
import { plain } from "../names";
import { pictureOf } from "../wildlife";
import type { Log } from "../useLog";
import { AnimalCard } from "./AnimalCard";
import { Animal } from "./Bits";

// The fine map, with small islands and borders, comes in when you open this page. Until then the rough one is there.
// Both are from Natural Earth, which is in the public domain. The fine one counts forty to a degree, the rough one ten.
let fine: { coasts: string; borders: string } | undefined;
const fetchFine = async () => (fine ??= { coasts: (await import("../assets/coasts.txt?raw")).default, borders: (await import("../assets/borders.txt?raw")).default });

const WIDE = 3600, HIGH = 1420;
const x = (lon: number) => (lon + 180) * 10, y = (lat: number) => (84 - lat) * 10;
type Bubble = { name: string; many: number; x: number; y: number };

// Bubbles that would cover each other move apart, in parts of the width of the map.
function spread(list: Bubble[], zoom: number, at: { x: number; y: number }, room: number) {
  const spots = list.map((one) => ({ ...one, trueLeft: 0.5 + ((one.x - at.x) / WIDE) * zoom, trueTop: 0.5 + ((one.y - at.y) / HIGH) * zoom * 0.86, left: 0.5 + ((one.x - at.x) / WIDE) * zoom, top: 0.5 + ((one.y - at.y) / HIGH) * zoom * 0.86 }));
  for (let turn = 0; turn < 60; turn++) for (const [index, a] of spots.entries()) for (const b of spots.slice(index + 1)) {
    const across = b.left - a.left, down = (b.top - a.top) * 0.5, gap = Math.hypot(across, down);
    if (gap >= room) continue;
    const push = (room - gap) / 2, [dx, dy] = gap > 0.001 ? [across / gap, down / gap] : [1, 0];
    a.left -= dx * push; b.left += dx * push; a.top -= dy * push * 2; b.top += dy * push * 2;
  }
  return spots;
}
// Close by, a bubble floats a little above the place itself.
const LIFT = 0.17;

const TROPICS = [23.4, 0, -23.4];
const month = (date: string) => new Date(`${date}T12:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const count = (many: number, one: string, more: string) => `${many} ${many === 1 ? one : more}`;

export function WorldMap({ log, sites, order, open, choose }: { log: Log; sites: Shelved[]; order: Order; open: (dive: Dive) => void; choose: (site: Shelved) => void }) {
  const [country, setCountry] = useState<string>();
  const [card, setCard] = useState("");
  const [detail, setDetail] = useState(fine);
  useEffect(() => { let here = true; void fetchFine().then((map) => { if (here) setDetail(map); }).catch(() => undefined); return () => { here = false; }; }, []);
  const list = useRef<HTMLDivElement>(null);
  const trips = new Map(log.groups.map((group) => [group.id, group.name]));
  const found = log.dives.map((dive) => { const spot = spotOf(dive, trips.get(dive.group)); return { dive, spot, land: spot?.country || dive.area.split(",").pop()!.trim() }; }).filter((one) => one.land || one.dive.place);
  const placed = found.filter((one): one is typeof one & { spot: Spot } => Boolean(one.spot));
  if (!found.length) return null;
  const group = (own: typeof placed, by: (spot: Spot) => string): Bubble[] => [...new Set(own.map((one) => by(one.spot)))].map((name) => {
    const those = own.filter((one) => by(one.spot) === name);
    const mean = (of: (spot: Spot) => number) => those.reduce((sum, one) => sum + of(one.spot), 0) / those.length;
    return { name, many: those.length, x: x(mean((spot) => spot.lon)), y: y(mean((spot) => spot.lat)) };
  }).sort((a, b) => b.many - a.many);
  const here = placed.filter((one) => one.spot.country === country);
  const spots = here.length ? group(here, (spot) => spot.name) : group(placed, (spot) => spot.country);
  const [xs, ys] = [spots.map((one) => one.x), spots.map((one) => one.y)];
  const zoom = here.length ? Math.min(26, WIDE / Math.max(138, (Math.max(...xs) - Math.min(...xs)) * 2.2, (Math.max(...ys) - Math.min(...ys)) * 5)) : 1;
  const at = here.length ? { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 } : { x: WIDE / 2, y: HIGH / 2 };
  const shown = spread(spots, zoom, at, here.length ? 0.26 : 0.13).map((one) => (here.length ? { ...one, top: one.top - LIFT } : one));
  // The dives come newest first.
  const lands = [...new Set(found.map((one) => one.land))].map((name) => ({ name, dives: found.filter((one) => one.land === name).map((one) => one.dive) }))
    .sort((a, b) => Number(!a.name) - Number(!b.name) || (order === "name" ? a.name.localeCompare(b.name) : order === "new" ? b.dives[0].date.localeCompare(a.dives[0].date) : b.dives.length - a.dives.length));
  const toggle = (name: string) => setCountry(country === name ? undefined : name);
  const fromMap = (name: string) => { setCountry(name); requestAnimationFrame(() => list.current?.querySelector("[aria-expanded=true]")?.scrollIntoView({ block: "nearest" })); };
  const seas = new Set(placed.map((one) => one.spot.sea).filter(Boolean)).size, off = lands.filter((land) => land.name && !placed.some((one) => one.land === land.name)).map((land) => land.name);
  return <>
    {placed.length > 0 && <div className="world">
      <svg viewBox={`0 0 ${WIDE} ${HIGH}`} preserveAspectRatio="none" aria-hidden="true" style={{ transform: `scale(${zoom}) translate(${((WIDE / 2 - at.x) / WIDE) * 100}%, ${((HIGH / 2 - at.y) / HIGH) * 100}%)` }}>{!here.length && <g className="tropics">{TROPICS.map((lat) => <line key={lat} x1="0" x2={WIDE} y1={y(lat)} y2={y(lat)} />)}</g>}{detail ? <g transform="scale(.25)"><path d={detail.coasts} />{here.length > 0 && <path className="borders" d={detail.borders} />}</g> : <path d={world} />}</svg>
      {here.length > 0 && <svg className="pins" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">{shown.map((one) => <path key={one.name} d={`M${one.trueLeft * 200} ${one.trueTop * 100}L${one.left * 200} ${one.top * 100}`} />)}</svg>}
      {here.length > 0 && shown.map((one) => <u key={one.name} style={{ left: `${one.trueLeft * 100}%`, top: `${one.trueTop * 100}%` }} />)}
      {shown.map((one) => (
        <button type="button" key={`${here.length ? "place" : "land"} ${one.name}`} style={{ left: `${one.left * 100}%`, top: `${one.top * 100}%` }} onClick={() => !here.length && fromMap(one.name)} aria-label={`${one.name}, ${count(one.many, "dive", "dives")}`}><i>{one.many}</i>{here.length > 0 && <b>{one.name}</b>}</button>
      ))}
      {here.length > 0 && <button type="button" className="whole" onClick={() => setCountry(undefined)}>‹ Whole world</button>}
    </div>}
    <p className="world-line">{[count(lands.filter((land) => land.name).length, "country", "countries"), seas > 0 && count(seas, "sea", "seas"), sites.length > 0 && count(sites.length, "dive site", "dive sites")].filter(Boolean).join(", ")}</p>
    <div className="lands" ref={list}>{lands.map(({ name, dives }) => {
      const shownNow = country === name, animals = [...new Map(dives.flatMap((dive) => dive.animals).map((animal) => [animal.toLowerCase(), animal])).values()].filter(pictureOf);
      return <Land key={name} name={name} dives={dives} shown={shownNow} toggle={() => toggle(name)} sites={sites} open={open} choose={choose} animals={animals} show={setCard} />;
    })}</div>
    {off.length > 0 && <Lost names={off} />}
    {card && <AnimalCard name={card} log={log} close={() => setCard("")} open={open} />}
  </>;
}

function Land({ name, dives, shown, toggle, sites, open, choose, animals, show }: { name: string; dives: Dive[]; shown: boolean; toggle: () => void; sites: Shelved[]; open: (dive: Dive) => void; choose: (site: Shelved) => void; animals: string[]; show: (animal: string) => void }) {
  // The same name can be a dive site in two countries, so these are only the dives from here.
  const names = [...new Map(dives.filter((dive) => plain(dive.place)).map((dive) => [plain(dive.place), dive.place])).values()];
  const own = names.map((site) => ({ site: sites.find((one) => cardId("place", one.name) === cardId("place", site)), dives: dives.filter((dive) => plain(dive.place) === plain(site)) })).sort((a, b) => b.dives.length - a.dives.length);
  return (
    <section>
      <button type="button" className="land" aria-expanded={shown} onClick={toggle}><b>{name || "No country yet"}</b><small>{month(dives[0].date)}</small><em>{count(dives.length, "dive", "dives")}</em><i aria-hidden="true" /></button>
      {shown && <div className="land-in">
        {own.map(({ site, dives: those }) => { const deepest = Math.max(0, ...those.map((dive) => dive.depth || 0)); return site && <button type="button" key={site.name} onClick={() => choose(site)}><b>{site.name}</b><span>{[deepest > 0 && `${deepest} m`, count(those.length, "dive", "dives")].filter(Boolean).join(" · ")}</span></button>; })}
        {dives.filter((dive) => !plain(dive.place)).map((dive) => <button type="button" key={dive.id} onClick={() => open(dive)}><b>Without a dive site</b><span>{spellDate(dive.date)}</span></button>)}
        {animals.length > 0 && <div className="met-with" aria-label="Who you met here">{animals.slice(0, 12).map((animal) => <button type="button" key={animal} aria-label={animal} onClick={() => show(animal)}><Animal name={animal} /></button>)}</div>}
      </div>}
    </section>
  );
}

const Lost = ({ names }: { names: string[] }) => <p className="tip">Not on the map yet: {names.join(", ")}. Add the country behind the area, like “Koh Tao, Thailand”.</p>;
