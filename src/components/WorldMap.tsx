// The world with a bubble for every country you dived in, and below it those countries with your dive sites.
// Open one, on the map or in the list, and the map comes closer. The trips you plan are there too, as a dashed bubble.
import { useEffect, useRef, useState } from "react";
import world from "../assets/world.txt?raw";
import { spotOf, wordsKey, type Spot } from "../atlas";
import { cardId } from "../cards";
import { spellDate, titleOf, today, type Dive } from "../dives";
import type { Order, Shelved } from "../library";
import { ahead, countdown, placeOf, type Trip } from "../trip";
import type { Log } from "../useLog";
import { FindPlace } from "./FindPlace";
import { Icon } from "./Icon";

// The fine map, with small islands and borders, comes in when you open this page. Until then the rough one is there.
// Both are from Natural Earth, which is in the public domain. The fine one counts forty to a degree, the rough one ten.
let fine: { coasts: string; borders: string } | undefined;
const fetchFine = async () => (fine ??= { coasts: (await import("../assets/coasts.txt?raw")).default, borders: (await import("../assets/borders.txt?raw")).default });

const WIDE = 3600, HIGH = 1420;
const x = (lon: number) => (lon + 180) * 10, y = (lat: number) => (84 - lat) * 10;
type Bubble = { name: string; many: number; x: number; y: number; trip?: Trip };

// Bubbles that would cover each other move apart, in parts of the width of the map. A flag stays exactly where your trip goes.
function spread(list: Bubble[], zoom: number, at: { x: number; y: number }, room: number) {
  const spots = list.map((one) => ({ ...one, trueLeft: 0.5 + ((one.x - at.x) / WIDE) * zoom, trueTop: 0.5 + ((one.y - at.y) / HIGH) * zoom * 0.86, left: 0.5 + ((one.x - at.x) / WIDE) * zoom, top: 0.5 + ((one.y - at.y) / HIGH) * zoom * 0.86 }));
  for (let turn = 0; turn < 60; turn++) for (const [index, a] of spots.entries()) for (const b of spots.slice(index + 1)) {
    const across = b.left - a.left, down = (b.top - a.top) * 0.5, gap = Math.hypot(across, down), need = a.trip || b.trip ? room * 0.8 : room;
    if (gap >= need || (a.trip && b.trip)) continue;
    const push = (need - gap) / 2, [byA, byB] = [a.trip ? 0 : b.trip ? 2 : 1, b.trip ? 0 : a.trip ? 2 : 1], [dx, dy] = gap > 0.001 ? [across / gap, down / gap] : [1, 0];
    a.left -= dx * push * byA; b.left += dx * push * byB; a.top -= dy * push * 2 * byA; b.top += dy * push * 2 * byB;
  }
  return spots;
}
// Close by, a bubble floats a little above the place itself.
const LIFT = 0.17;

const TROPICS = [23.4, 0, -23.4];
const count = (many: number, one: string, more: string) => `${many} ${many === 1 ? one : more}`;

export function WorldMap({ log, sites, order, open, choose, plan }: { plan: (id: string) => void; log: Log; sites: Shelved[]; order: Order; open: (dive: Dive) => void; choose: (site: Shelved) => void }) {
  const [country, setCountry] = useState<string>();
  const [finding, setFinding] = useState("");
  const [detail, setDetail] = useState(fine);
  useEffect(() => { let here = true; void fetchFine().then((map) => { if (here) setDetail(map); }).catch(() => undefined); return () => { here = false; }; }, []);
  const list = useRef<HTMLDivElement>(null);
  const trips = new Map(log.groups.map((group) => [group.id, group.name]));
  const found = log.dives.map((dive) => { const spot = spotOf(dive, trips.get(dive.group)); return { dive, spot, land: spot?.country || dive.area.split(",").pop()!.trim() }; }).filter((one) => one.land || one.dive.place);
  const placed = found.filter((one): one is typeof one & { spot: Spot } => Boolean(one.spot));
  // A trip that began already has its dives. A trip without a place, or one the map doesn't know, only stands in the list.
  const coming = ahead(log.profile.trips, today()).filter((trip) => trip.area).map((trip) => ({ trip, spot: spotOf({ place: "", area: trip.area }) }));
  if (!found.length && !coming.length) return null;
  const group = (own: typeof placed, by: (spot: Spot) => string): Bubble[] => [...new Set(own.map((one) => by(one.spot)))].map((name) => {
    const those = own.filter((one) => by(one.spot) === name);
    const mean = (of: (spot: Spot) => number) => those.reduce((sum, one) => sum + of(one.spot), 0) / those.length;
    return { name, many: those.length, x: x(mean((spot) => spot.lon)), y: y(mean((spot) => spot.lat)) };
  }).sort((a, b) => b.many - a.many);
  const here = placed.filter((one) => one.spot.country === country);
  const planned = coming.flatMap(({ trip, spot }): Bubble[] => (spot && (!here.length || spot.country === country) ? [{ name: placeOf(trip), many: 0, x: x(spot.lon), y: y(spot.lat), trip }] : []));
  const spots = [...(here.length ? group(here, (spot) => spot.name) : group(placed, (spot) => spot.country)), ...planned];
  const [xs, ys] = [spots.map((one) => one.x), spots.map((one) => one.y)];
  const zoom = here.length ? Math.min(26, WIDE / Math.max(138, (Math.max(...xs) - Math.min(...xs)) * 2.2, (Math.max(...ys) - Math.min(...ys)) * 5)) : 1;
  const at = here.length ? { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 } : { x: WIDE / 2, y: HIGH / 2 };
  const shown = spread(spots, zoom, at, here.length ? 0.26 : 0.13).map((one) => (here.length ? { ...one, top: one.top - LIFT } : one));
  // The dives come newest first.
  const lands = [...new Set(found.map((one) => one.land))].map((name) => ({ name, dives: found.filter((one) => one.land === name).map((one) => one.dive) }))
    .sort((a, b) => Number(!a.name) - Number(!b.name) || (order === "name" ? a.name.localeCompare(b.name) : order === "new" ? b.dives[0].date.localeCompare(a.dives[0].date) : b.dives.length - a.dives.length));
  const toggle = (name: string) => setCountry(country === name ? undefined : name);
  const fromMap = (name: string) => { setCountry(name); requestAnimationFrame(() => list.current?.querySelector("[aria-expanded=true]")?.scrollIntoView({ block: "nearest" })); };
  const seas = new Set(placed.map((one) => one.spot.sea).filter(Boolean)).size, off = [...new Set([...found.filter((one) => !one.spot).map((one) => one.dive.area || one.dive.place), ...coming.filter((one) => !one.spot).map((one) => one.trip.area)])];
  const siteOf = (spot: string) => { const own = here.filter((one) => one.spot.name === spot).map((one) => cardId("place", one.dive.place)); return own.every((id) => id === own[0]) ? sites.find((site) => cardId("place", site.name) === own[0]) : undefined; };
  return <>
    {placed.length + planned.length > 0 && <div className="world">
      <svg viewBox={`0 0 ${WIDE} ${HIGH}`} preserveAspectRatio="none" aria-hidden="true" style={{ transform: `scale(${zoom}) translate(${((WIDE / 2 - at.x) / WIDE) * 100}%, ${((HIGH / 2 - at.y) / HIGH) * 100}%)` }}>{!here.length && <g className="tropics">{TROPICS.map((lat) => <line key={lat} x1="0" x2={WIDE} y1={y(lat)} y2={y(lat)} />)}</g>}{detail ? <g transform="scale(.25)"><path d={detail.coasts} />{here.length > 0 && <path className="borders" d={detail.borders} />}</g> : <path d={world} />}</svg>
      {here.length > 0 && <svg className="pins" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true">{shown.map((one) => <path key={one.name} d={`M${one.trueLeft * 200} ${one.trueTop * 100}L${one.left * 200} ${one.top * 100}`} />)}</svg>}
      {here.length > 0 && shown.map((one) => <u key={one.name} style={{ left: `${one.trueLeft * 100}%`, top: `${one.trueTop * 100}%` }} />)}
      {shown.map((one) => one.trip ? <button type="button" className="planned" key={one.trip.id} style={{ left: `${one.left * 100}%`, top: `${one.top * 100}%` }} onClick={() => plan(one.trip!.id)} aria-label={`Planned trip: ${one.name}`}><i><Icon name="flag" size={17} /></i>{here.length > 0 && <b>{one.name}</b>}</button> : (
        <button type="button" key={`${here.length ? "place" : "land"} ${one.name}`} style={{ left: `${one.left * 100}%`, top: `${one.top * 100}%` }} onClick={() => { if (!here.length) return fromMap(one.name); const site = siteOf(one.name); if (site) choose(site); }} aria-label={`${one.name}, ${count(one.many, "dive", "dives")}`}><i>{one.many}</i>{here.length > 0 && <b>{one.name}</b>}</button>
      ))}
      {here.length > 0 && <button type="button" className="whole" onClick={() => setCountry(undefined)}>‹ Whole world</button>}
    </div>}
    <p className="world-line">{[count(lands.filter((land) => land.name).length, "country", "countries"), seas > 0 && count(seas, "sea", "seas"), sites.length > 0 && count(sites.length, "dive site", "dive sites")].filter(Boolean).join(", ")}</p>
    <div className="lands small-lands" ref={list}>
      {coming.map(({ trip }) => { const { count: many, unit } = countdown(today(), trip.date); return <section key={trip.id}><button type="button" className="land" onClick={() => plan(trip.id)}><b>{trip.area}</b><em>{trip.date > today() ? `in ${many} ${unit}` : "now"} ›</em></button></section>; })}
      {lands.map(({ name, dives }) => <section key={name}>
        <button type="button" className="land" aria-expanded={country === name} onClick={() => toggle(name)}><b>{name || "No country yet"}</b><em>{count(dives.length, "dive", "dives")}</em><i aria-hidden="true" /></button>
        {country === name && <div className="land-in">{dives.map((dive) => <button type="button" key={dive.id} onClick={() => open(dive)}><b>{titleOf(dive).split(",")[0]}</b><span>{spellDate(dive.date)} ›</span></button>)}</div>}
      </section>)}
    </div>
    {off.length > 0 && <div className="lost"><span>Not on the map yet</span>{off.map((name) => <button type="button" className="chip" key={name} onClick={() => setFinding(name)}><Icon name="globe" size={16} />{name}</button>)}</div>}
    {finding && <FindPlace words={finding} close={() => setFinding("")} choose={(one) => { log.setProfile({ ...log.profile, found: { ...log.profile.found, [wordsKey(finding)]: { name: one.name, country: one.country || one.name, lon: one.lon, lat: one.lat } } }); setFinding(""); }} />}
  </>;
}
