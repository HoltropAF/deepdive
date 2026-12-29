// Three pictures in Stats: the air you used, your best dives, and how your list of animals grew.
import { useState } from "react";
import { met, spellDate, spellTime, titleOf, type Dive } from "../dives";
import { factsOf, states } from "../facts";
import type { Log } from "../useLog";
import { AnimalCard } from "./AnimalCard";
import { Animal } from "./Bits";
import { Icon, type IconName } from "./Icon";

export function Records({ dives, open }: { dives: Dive[]; open: (dive: Dive) => void }) {
  const most = (of: (dive: Dive) => number | undefined, sign = 1) => dives.filter((dive) => of(dive) !== undefined).sort((a, b) => sign * (of(b)! - of(a)!) || b.date.localeCompare(a.date))[0];
  const temps = new Set(dives.flatMap((dive) => dive.temp ?? []));
  const rows = ([
    ["stats", "The longest", most((dive) => dive.minutes), (dive) => spellTime(dive.minutes!)],
    ["wildlife", "Most kinds of animals", most((dive) => dive.animals.length || undefined), (dive) => `${dive.animals.length}`],
    ["high", "The clearest water", most((dive) => dive.vis), (dive) => `${dive.vis} m`],
    ...(temps.size > 1 ? [["sun", "The warmest", most((dive) => dive.temp), (dive: Dive) => `${dive.temp} °C`], ["wave", "The coldest", most((dive) => dive.temp, -1), (dive: Dive) => `${dive.temp} °C`]] as Array<Row> : []),
  ] satisfies Row[] as Row[]).filter(([, , dive]) => dive);
  if (dives.length < 2 || !rows.length) return null;
  return (
    <section className="chart-card records">
      <h2>Dives that stand out</h2>
      <div className="rows">{rows.map(([icon, name, dive, value]) => <button type="button" className="row" key={name} onClick={() => open(dive!)}><i><Icon name={icon} size={20} /></i><b>{name}<small>{titleOf(dive!)}, {spellDate(dive!.date)}</small></b><em>{value(dive!)} ›</em></button>)}</div>
    </section>
  );
}
type Row = [IconName, string, Dive | undefined, (dive: Dive) => string];

const FULL = 230;
// Every dive a tank: the full part is what you came back with.
export function Tanks({ dives, open }: { dives: Dive[]; open: (dive: Dive) => void }) {
  const list = dives.filter((dive) => dive.airIn !== undefined && dive.airOut !== undefined && dive.minutes && dive.airIn > dive.airOut).slice(0, 9).reverse();
  const [chosen, setChosen] = useState("");
  if (list.length < 2) return null;
  const dive = list.find((one) => one.id === chosen) || list[list.length - 1];
  const rate = (one: Dive) => (one.airIn! - one.airOut!) / one.minutes!;
  const top = Math.max(FULL, ...list.map((one) => one.airIn!));
  return (
    <section className="chart-card">
      <h2>What was left in your tank</h2>
      <p className="sub">Your last {list.length} dives with air filled in, the newest on the right.</p>
      <div className="tanks">{list.map((one) => {
        const part = (bar: number) => 96 - (bar / top) * 80;
        return (
          <button type="button" key={one.id} aria-pressed={one.id === dive.id} aria-label={`${titleOf(one)}, ${spellDate(one.date)}: from ${one.airIn} to ${one.airOut} bar`} onClick={() => setChosen(one.id)}>
            <svg viewBox="0 0 34 100" aria-hidden="true">
              <path d="M13 1h8v3h5v3h-5v4h-8z" className="valve" />
              <clipPath id={`tank-${one.id}`}><path d="M3 28C3 16 9 11 17 11s14 5 14 17V92q0 5-5 5H8q-5 0-5-5z" /></clipPath>
              <g clipPath={`url(#tank-${one.id})`}><path d="M0 0H34V100H0Z" className="empty-part" /><path d={`M0 ${part(one.airIn!)}H34V100H0Z`} className="used" /><path d={`M0 ${part(one.airOut!)}H34V100H0Z`} className="left" /><path d="M7 26V90" className="shine" /></g>
            </svg>
          </button>
        );
      })}</div>
      <button type="button" className="row" onClick={() => open(dive)}><b>{titleOf(dive)}<small>{dive.airIn} to {dive.airOut} bar, about {rate(dive).toFixed(1)} bar a minute</small></b><em>{dive.depth !== undefined && `${dive.depth} m `}›</em></button>
      <p className="tip">Deeper dives use more air, so compare dives of the same depth.</p>
    </section>
  );
}

// The curve biologists draw: how many kinds you knew after every dive. It gets flatter once you have met most of them.
export function Curve({ dives, open }: { dives: Dive[]; open: (dive: Dive) => void }) {
  const list = [...dives].reverse();
  const [chosen, setChosen] = useState("");
  const counts = list.map((_, index) => met(list.slice(0, index + 1)).length);
  const total = counts[counts.length - 1];
  if (list.length < 3 || total < 3) return null;
  const wide = 320, high = 130;
  const x = (index: number) => 8 + (index / (list.length - 1)) * (wide - 16), y = (count: number) => high - 6 - (count / total) * (high - 34);
  const line = counts.map((count, index) => `${index ? "L" : "M"}${x(index).toFixed(1)} ${y(count).toFixed(1)}`).join("");
  const fresh = (index: number) => counts[index] - (counts[index - 1] || 0);
  const best = counts.reduce((top, _, index) => (fresh(index) >= fresh(top) ? index : top), 0);
  const at = Math.max(0, list.findIndex((one) => one.id === chosen)) || (chosen === list[0].id ? 0 : best);
  const dive = list[at];
  // Too many dives to tap one by one: then a tap takes the nearest.
  const pick = (event: React.PointerEvent<HTMLDivElement>) => { const box = event.currentTarget.getBoundingClientRect(); setChosen(list[Math.min(list.length - 1, Math.max(0, Math.round((((event.clientX - box.left) / box.width) * wide - 8) / (wide - 16) * (list.length - 1))))].id); };
  return (
    <section className="chart-card">
      <h2>New kinds, dive by dive</h2>
      <p className="sub">Every rise is an animal you had never met before.</p>
      <div className="curve" onPointerDown={pick}>
        <svg viewBox={`0 0 ${wide} ${high}`} role="img" aria-label={`From ${counts[0]} kinds after your first dive to ${total} after ${list.length}`}>
          <path d={`${line}L${x(list.length - 1)} ${high}L${x(0)} ${high}Z`} className="under" /><path d={line} className="line" />
          <path d={`M${x(at)} ${y(counts[at])}V${high}`} className="drop" /><circle cx={x(at)} cy={y(counts[at])} r="5.500" />
          <text x={wide - 8} y={y(total) - 10} textAnchor="end">{total} kinds</text>
        </svg>
      </div>
      <button type="button" className="row" onClick={() => open(dive)}><b>{titleOf(dive)}<small>{spellDate(dive.date)}</small></b><em>{fresh(at) ? `${fresh(at)} new` : "nobody new"} ›</em></button>
    </section>
  );
}

const risk = ["CR", "EN", "VU"] as const;
// The ones you met that are in trouble in the wild.
export function Threatened({ log, open }: { log: Log; open: (dive: Dive) => void }) {
  const [card, setCard] = useState("");
  const list = log.animals.flatMap(({ name }) => { const state = factsOf(name)?.state; const at = risk.findIndex((one) => one === state); return at < 0 ? [] : [{ name, at }]; }).sort((a, b) => a.at - b.at);
  if (!list.length) return null;
  return (
    <section className="chart-card">
      <h2>Rare to have met</h2>
      <p className="sub">{list.length === 1 ? "One of your animals is" : `${list.length} of your animals are`} threatened in the wild, says the IUCN Red List.</p>
      <div className="often wrap">{list.map(({ name, at }) => <button type="button" key={name} onClick={() => setCard(name)}><Animal name={name} /><b>{name}</b><small>{states[risk[at]].toLowerCase()}</small></button>)}</div>
      {card && <AnimalCard name={card} log={log} close={() => setCard("")} open={open} />}
    </section>
  );
}
