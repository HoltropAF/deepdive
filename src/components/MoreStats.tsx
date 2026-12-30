// Two pictures in Stats: how your list of animals grew, and which of them are threatened.
import { useState } from "react";
import { met, spellDate, titleOf, type Dive } from "../dives";
import { factsOf, states } from "../facts";
import type { Log } from "../useLog";
import { AnimalCard } from "./AnimalCard";
import { Animal } from "./Bits";
import { Fold } from "./Numbers";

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
    <Fold name="Your list" about="how it grew" value={`${total} kinds`}>
      <p className="sub">Every rise is an animal you had never met before.</p>
      <div className="curve" onPointerDown={pick}>
        <svg viewBox={`0 0 ${wide} ${high}`} role="img" aria-label={`From ${counts[0]} kinds after your first dive to ${total} after ${list.length}`}>
          <path d={`${line}L${x(list.length - 1)} ${high}L${x(0)} ${high}Z`} className="under" /><path d={line} className="line" />
          <path d={`M${x(at)} ${y(counts[at])}V${high}`} className="drop" /><circle cx={x(at)} cy={y(counts[at])} r="5.500" />
          <text x={wide - 8} y={y(total) - 10} textAnchor="end">{total} kinds</text>
        </svg>
      </div>
      <button type="button" className="row" onClick={() => open(dive)}><b>{titleOf(dive)}<small>{spellDate(dive.date)}</small></b><em>{fresh(at) ? `${fresh(at)} new` : "nobody new"} ›</em></button>
    </Fold>
  );
}

const risk = ["CR", "EN", "VU"] as const;
// The ones you met that are in trouble in the wild.
export function Threatened({ log, open }: { log: Log; open: (dive: Dive) => void }) {
  const [card, setCard] = useState("");
  const list = log.animals.flatMap(({ name }) => { const state = factsOf(name)?.state; const at = risk.findIndex((one) => one === state); return at < 0 ? [] : [{ name, at }]; }).sort((a, b) => a.at - b.at);
  if (!list.length) return null;
  return (
    <Fold name="Rare to have met" value={`${list.length}`}>
      <p className="sub">{list.length === 1 ? "One of your animals is" : `${list.length} of your animals are`} threatened in the wild, says the IUCN Red List.</p>
      <div className="often wrap">{list.map(({ name, at }) => <button type="button" key={name} onClick={() => setCard(name)}><Animal name={name} /><b>{name}</b><small>{states[risk[at]].toLowerCase()}</small></button>)}</div>
      {card && <AnimalCard name={card} log={log} close={() => setCard("")} open={open} />}
    </Fold>
  );
}
