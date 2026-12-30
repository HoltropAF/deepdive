import { ahead, justBack, placeOf as placeOfTrip, sayTrip } from "../trip";
import { stopsMade } from "../ascent";
import { useRef, useState } from "react";
import hero from "../assets/hero.webp";
import { AnimalCard } from "../components/AnimalCard";
import { Animal } from "../components/Bits";
import { Icon } from "../components/Icon";
import { NightLights } from "../components/NightLights";
import { Stamp } from "../components/Stamp";
import { spellDate, spellTime, titleOf, yearsAgo, type Dive, today } from "../dives";
import { seasonNow } from "../seasons";
import { moves } from "../settings";
import { isLight, pictureOf } from "../wildlife";
import type { Log } from "../useLog";
import { Scene } from "../scenes/Scene";
import { backdropOf, hasLights, placeOf } from "../scenes/places";

// These don't swim past: they show up on the bottom.
const onBottom = /octopus|scorpionfish|flounder|crab|lobster|urchin|sea star|cucumber|shrimp|clam|eel|nudibranch|bunny|leaf sheep|shawl|seahorse/i;
const big = /shark|manta|turtle|dolphin|eagle ray|grouper|barracuda/i;

// How deep you are, from 0 to 1, along the way from the left to the right.
const ease = (part: number) => { const t = Math.min(1, Math.max(0, part)); return t * t * (3 - 2 * t); };
// Down in the first third, and up again past every stop: each one is a flat piece at its own part of the depth.
const depthAt = (x: number, stops: number[] = [0.2]) => {
  const [start, end] = [stops.length > 1 ? 0.54 : 0.6, 0.93], step = (end - start) / stops.length;
  return [...stops, 0].reduce((deep, part, index) => deep - ((index ? stops[index - 1] : 1) - part) * ease(index < stops.length ? (x - start - index * step) / (step * (stops.length > 1 ? 0.62 : 0.79)) : (x - end) / 0.07), ease(x / 0.34));
};

// The line of the dive, with everyone you met hanging on it.
function Line({ dive, deepest, current, choose }: { dive: Dive; deepest: number; current: string; choose: (name: string) => void }) {
  const low = 26 + 58 * (dive.depth ? 0.45 + 0.55 * (dive.depth / deepest) : 0.7);
  const deep = dive.depth || 0, stops = stopsMade(dive).filter((one) => one.depth < deep - 1).map((one) => Math.min(0.85, one.depth / deep));
  const at = (x: number) => 24 + (low - 24) * depthAt(x, stops.length > 1 ? stops : undefined);
  const room = 7;
  const shown = dive.animals.slice(0, room);
  const left = 0.5 - Math.min(0.4, (shown.length - 1) * 0.08);
  return (
    <div className="met-line">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={`M${Array.from({ length: 81 }, (_, index) => `${index * 1.25} ${at(index / 80).toFixed(2)}`).join("L")}`} /></svg>
      {shown.map((name, index) => {
        const x = shown.length < 2 ? 0.5 : left + ((1 - 2 * left) * index) / (shown.length - 1);
        return <button type="button" className="bead" key={name} aria-label={name} aria-pressed={name === current} onClick={() => choose(name)} style={{ left: `${x * 100}%`, top: `${at(x)}%` }}><Animal name={name} /></button>;
      })}
    </div>
  );
}

// One dive as a picture. Some of the animals stay in the distance, and they swim past one by one. One you called says its name.
function Memory({ log, dive, open }: { log: Log; dive: Dive; open: (dive: Dive) => void }) {
  const swimmers = dive.animals.filter((name) => pictureOf(name) && !isLight(name));
  const [turn, setTurn] = useState({ name: swimmers[0] || "", count: 0, called: false });
  const [card, setCard] = useState("");
  const group = log.groups.find((one) => one.id === dive.group);
  const next = () => setTurn({ name: swimmers[(swimmers.indexOf(turn.name) + 1) % swimmers.length], count: turn.count + 1, called: false });
  const choose = (name: string) => (swimmers.includes(name) ? setTurn({ name, count: turn.count + 1, called: true }) : setCard(name));
  // The first sentence of your note that is short enough to read at a glance. A list has no sentences.
  const said = dive.note.split(/[\n]+|(?<=[.!?]) +/).map((one) => one.trim()).find((one) => one.length > 8 && one.length < 62 && !one.includes(":") && (/[.!?]$/.test(one) || one === dive.note.trim()));
  const ago = yearsAgo(dive.date);
  const birthday = seasonNow(log.profile.birthday) === "birthday";
  const far = swimmers.filter((name) => !onBottom.test(name)).slice(0, 3);
  return <>
    <Scene className="memory" place={placeOf([dive], group)} tall={backdropOf(dive, group)} lights={hasLights(dive)}>
      {far.map((name, index) => <i key={name} className={`far-away ${name === turn.name ? "gone" : ""}`} style={{ "--picture": `url("${pictureOf(name)}")` } as React.CSSProperties} data-spot={index} />)}
      {turn.name && <button type="button" key={turn.count} aria-label={turn.name} onAnimationEnd={(event) => event.target === event.currentTarget && next()} onClick={() => setCard(turn.name)} className={`passing ${onBottom.test(turn.name) ? "low" : ""} ${big.test(turn.name) ? "big" : ""}`}><img src={pictureOf(turn.name)} alt="" />{turn.called && <b>{turn.name}</b>}</button>}
      {group && <Stamp group={group} dives={log.dives.filter((one) => one.group === group.id)} />}
      <button type="button" className="memory-title" onClick={() => open(dive)}>
        {(birthday || ago) && <em>{birthday ? `Happy birthday${log.profile.name ? `, ${log.profile.name}` : ""}!` : `${ago!.years === 1 ? "A year" : `${ago!.years} years`} ago ${ago!.exact ? "today" : "this week"}`}</em>}
        <small>{[spellDate(dive.date), dive.depth !== undefined && `${dive.depth} m`, dive.minutes !== undefined && spellTime(dive.minutes)].filter(Boolean).join(" · ")} ›</small>
        <b>{titleOf(dive).split(",")[0]}</b>
        {said && <q>{said.replace(/\.$/, "")}</q>}
      </button>
    </Scene>
    {dive.night && moves() && <NightLights found={() => log.find("glow")} />}
    <Line dive={dive} deepest={Math.max(...log.dives.map((one) => one.depth || 0), 1)} current={moves() ? "" : turn.name} choose={choose} />
    {card && <AnimalCard name={card} log={log} close={() => setCard("")} open={open} />}
  </>;
}

// A dive you just made comes first, and then one you made on this day in another year. Otherwise it is a surprise which one you see.
const anyOther = (dives: Dive[], id = "") => { const others = dives.filter((dive) => dive.id !== id); return others[Math.floor(Math.random() * others.length)]?.id || id; };
const firstOne = (dives: Dive[]) => (dives[0] && Date.now() - new Date(`${dives[0].date}T12:00`).getTime() < 14 * 864e5 ? dives[0].id : (dives.find((dive) => yearsAgo(dive.date)?.exact) || dives.find((dive) => yearsAgo(dive.date)))?.id || anyOther(dives));

export function Home({ log, add, open, plan }: { log: Log; add: () => void; plan: (id: string) => void; open: (dive: Dive) => void }) {
  const trip = ahead(log.profile.trips, today())[0], back = trip ? undefined : justBack(log.profile.trips, today(), log.dives);
  const [id, setId] = useState(() => firstOne(log.dives));
  const known = useRef(new Set(log.dives.map((dive) => dive.id)));
  const fresh = log.dives.find((dive) => !known.current.has(dive.id));
  const dive = fresh || log.dives.find((one) => one.id === id) || log.dives[0];
  const another = () => { known.current = new Set(log.dives.map((one) => one.id)); setId(anyOther(log.dives, dive.id)); };
  return (
    <section className={`page home ${dive ? "remember" : ""} ${trip || back ? "going" : ""}`}>
      <h1 className="hidden-title">deepdive</h1>
      {dive ? <Memory key={dive.id} log={log} dive={dive} open={open} /> : <>
        <img className="hero" src={hero} width="900" height="536" alt="Down to the last bubble." />
        <p className="empty">No dives yet. Log your first one, or <button type="button" className="link" onClick={log.showExamples}>look around with example dives</button>.</p>
      </>}
      {(trip || back) && <button type="button" className="go-strip" onClick={() => (trip ? plan(trip.id) : add())}><Icon name="day" size={21} /><span><b>{trip ? sayTrip(trip, today()) : `Back from ${placeOfTrip(back!) || "your trip"}?`}</b><small>{trip ? (trip.date > today() ? "Before you go" : "Your card, and who you could meet") : "Log the dives you made"}</small></span><i aria-hidden="true">›</i></button>}
      <div className="home-buttons">
        {log.dives.length > 1 && <button type="button" className="other" onClick={another}>Another dive</button>}
        <button type="button" className="primary" onClick={add}><Icon name="plus" size={20} />Log a dive</button>
      </div>
    </section>
  );
}
