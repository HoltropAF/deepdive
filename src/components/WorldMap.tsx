// The world with a bubble for every country you dived in. Tap one to come closer and see its places, dives and animals.
import { useState } from "react";
import world from "../assets/world.txt?raw";
import { spotOf, type Spot } from "../atlas";
import { spellDate, titleOf, type Dive } from "../dives";
import type { Log } from "../useLog";
import { AnimalCard } from "./AnimalCard";
import { Animal } from "./Bits";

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

export function WorldMap({ log, open }: { log: Log; open: (dive: Dive) => void }) {
  const [country, setCountry] = useState("");
  const [card, setCard] = useState("");
  const trips = new Map(log.groups.map((group) => [group.id, group.name]));
  const found = log.dives.map((dive) => ({ dive, spot: spotOf(dive, trips.get(dive.group)) }));
  const placed = found.filter((one): one is { dive: Dive; spot: Spot } => Boolean(one.spot));
  const lost = [...new Set(found.filter((one) => !one.spot && one.dive.area).map((one) => one.dive.area))];
  const group = (list: typeof placed, by: (spot: Spot) => string): Bubble[] => [...new Set(list.map((one) => by(one.spot)))].map((name) => {
    const own = list.filter((one) => by(one.spot) === name);
    const mean = (of: (spot: Spot) => number) => own.reduce((sum, one) => sum + of(one.spot), 0) / own.length;
    return { name, many: own.length, x: x(mean((spot) => spot.lon)), y: y(mean((spot) => spot.lat)) };
  }).sort((a, b) => b.many - a.many);
  const lands = group(placed, (spot) => spot.country);
  if (!lands.length) return lost.length ? <section className="chart-card"><h2>Your diving world</h2><Lost names={lost} /></section> : null;
  const here = placed.filter((one) => one.spot.country === country);
  const spots = here.length ? group(here, (spot) => spot.name) : lands;
  const [xs, ys] = [spots.map((one) => one.x), spots.map((one) => one.y)];
  const zoom = here.length ? Math.min(16, WIDE / Math.max(225, (Math.max(...xs) - Math.min(...xs)) * 2.2, (Math.max(...ys) - Math.min(...ys)) * 5)) : 1;
  const at = here.length ? { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 } : { x: WIDE / 2, y: HIGH / 2 };
  const shown = spread(spots, zoom, at, here.length ? 0.26 : 0.13).map((one) => (here.length ? { ...one, top: one.top - LIFT } : one));
  const unique = (of: (spot: Spot) => string, list = placed) => [...new Set(list.map((one) => of(one.spot)).filter(Boolean))];
  const animals = [...new Map(here.flatMap((one) => one.dive.animals).map((name) => [name.toLowerCase(), name])).values()];
  const count = (many: number, one: string, more: string) => `${many} ${many === 1 ? one : more}`;
  return (
    <section className="chart-card">
      <h2>{country && here.length ? country : "Your diving world"}</h2>
      <p className="sub">{here.length ? [...unique((spot) => spot.sea, here), ...unique((spot) => spot.continent, here)].join(" · ") : [count(unique((spot) => spot.continent).length, "continent", "continents"), count(lands.length, "country", "countries"), count(unique((spot) => spot.sea).length, "sea", "seas")].join(" · ")}</p>
      <div className="world">
        <svg viewBox={`0 0 ${WIDE} ${HIGH}`} preserveAspectRatio="none" aria-hidden="true" style={{ transform: `scale(${zoom}) translate(${((WIDE / 2 - at.x) / WIDE) * 100}%, ${((HIGH / 2 - at.y) / HIGH) * 100}%)` }}><path d={world} /></svg>
        {here.length > 0 && <svg className="pins" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">{shown.map((one) => <path key={one.name} d={`M${one.trueLeft * 200} ${one.trueTop * 100}L${one.left * 200} ${one.top * 100}`} />)}</svg>}
        {here.length > 0 && shown.map((one) => <u key={one.name} style={{ left: `${one.trueLeft * 100}%`, top: `${one.trueTop * 100}%` }} />)}
        {shown.map((one) => (
          <button type="button" key={`${here.length ? "place" : "land"} ${one.name}`} style={{ left: `${one.left * 100}%`, top: `${one.top * 100}%` }} onClick={() => !here.length && setCountry(one.name)} aria-label={`${one.name}, ${count(one.many, "dive", "dives")}`}><i>{one.many}</i>{here.length > 0 && <b>{one.name}</b>}</button>
        ))}
        {here.length > 0 && <button type="button" className="whole" onClick={() => setCountry("")}>‹ Whole world</button>}
      </div>
      {here.length ? <>
        {animals.length > 0 && <><h3>Who you met here</h3><div className="often wrap">{animals.map((name) => <button type="button" key={name} onClick={() => setCard(name)}><Animal name={name} /><b>{name}</b></button>)}</div></>}
        <h3>Your dives here</h3>
        <div className="rows">{here.map(({ dive }) => <button type="button" className="row" key={dive.id} onClick={() => open(dive)}><b>{titleOf(dive)}</b><em>{spellDate(dive.date)} ›</em></button>)}</div>
      </> : <div className="rows">{lands.map((one) => <button type="button" className="row" key={one.name} onClick={() => setCountry(one.name)}><b>{one.name}<small>{[...group(placed.filter(({ spot }) => spot.country === one.name), (spot) => spot.name).map((place) => place.name), ...unique((spot) => spot.sea, placed.filter(({ spot }) => spot.country === one.name))].filter((word) => word !== one.name).join(", ")}</small></b><em>{count(one.many, "dive", "dives")} ›</em></button>)}</div>}
      {!here.length && lost.length > 0 && <Lost names={lost} />}
      {card && <AnimalCard name={card} log={log} close={() => setCard("")} open={open} />}
    </section>
  );
}

const Lost = ({ names }: { names: string[] }) => <p className="tip">Not on the map yet: {names.join(", ")}. Add the country behind the area, like “Koh Tao, Thailand”.</p>;
