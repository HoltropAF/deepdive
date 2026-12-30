// Stats of your diving: your last dives in one sea, one tank for your air, and a quiet line for the rest.
import { useState, type ReactNode } from "react";
import { countBy, spellDate, spellTime, titleOf, type Dive } from "../dives";
import { lookOf } from "../screens/words";
import { Swimmer } from "./Portraits";

type Shown = { dives: Dive[]; open: (dive: Dive) => void };
const mean = (list: number[]) => list.reduce((sum, one) => sum + one, 0) / list.length;

// Every dive hangs as deep as it went. The diver is at the deepest, or at the one you tap.
export function Sea({ dives, open }: Shown) {
  const deep = dives.filter((dive) => dive.depth);
  const [chosen, setChosen] = useState("");
  if (!deep.length) return null;
  // The last twelve, and your deepest one always, also when that was longer ago.
  const deepest = deep.reduce((a, b) => (b.depth! > a.depth! ? b : a));
  const list = (deep.indexOf(deepest) < 12 ? deep.slice(0, 12) : [...deep.slice(0, 11), deepest]).reverse();
  const dive = list.find((one) => one.id === chosen) || deepest, usual = Math.round(mean(deep.map((one) => one.depth!)));
  const floor = Math.max(8, deepest.depth! * 1.14), step = floor > 45 ? 20 : floor > 22 ? 10 : 5;
  const down = (metres: number) => `${(metres / floor) * 100}%`, across = (index: number) => (list.length === 1 ? 45 : 7 + (index / (list.length - 1)) * 72);
  return (
    <section className="numbers-sea" aria-label="How deep you went">
      <svg className="waves" viewBox="0 0 384 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5q16-5 32 0t32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0 32 0" /></svg>
      <div className="hanging">
        {Array.from({ length: Math.floor(floor / step) }, (_, index) => (index + 1) * step).map((line) => <span className="metres" key={line} style={{ top: down(line) }}>{line} m</span>)}
        {deep.length > 1 && <span className="usual" style={{ top: down(usual) }} />}
        {list.map((one, index) => <button type="button" key={one.id} style={{ left: `${across(index)}%` }} aria-pressed={one === dive} aria-label={`${titleOf(one)}, ${spellDate(one.date)}: ${one.depth} metres`} onClick={() => setChosen(one.id)}><i style={{ height: down(one.depth!) }} /></button>)}
        <span className="you" style={{ top: down(dive.depth!), left: `clamp(0px, ${across(list.indexOf(dive))}% - 52px, 100% - 156px)` }} aria-hidden="true"><Swimmer name="you" look={21} /></span>
      </div>
      <button type="button" className="this-dive" onClick={() => open(dive)}><b>{dive.depth} m{dive === deepest && deep.length > 1 ? ", your deepest" : ""}</b><small>{titleOf(dive)}, {spellDate(dive.date)} ›</small></button>
      {deep.length > 1 && <p><i aria-hidden="true" />You usually go to {usual} m</p>}
    </section>
  );
}

const RESERVE = 50;
// One tank, filled as far as you usually come up with.
export function Air({ dives, open }: Shown) {
  const list = dives.filter((dive) => dive.airOut !== undefined && dive.airOut > 0);
  if (!list.length) return null;
  const left = Math.round(mean(list.map((dive) => dive.airOut!)) / 5) * 5, least = list.reduce((a, b) => (b.airOut! < a.airOut! ? b : a));
  const rates = list.filter((dive) => dive.airIn && dive.minutes && dive.airIn > dive.airOut!).map((dive) => (dive.airIn! - dive.airOut!) / dive.minutes!);
  const top = Math.max(200, ...list.map((dive) => dive.airOut!)), part = (bar: number) => 184 - (bar / top) * 146;
  return (
    <section className="numbers-air">
      <svg viewBox="0 0 96 196" aria-hidden="true">
        <defs><linearGradient id="air-shine" x2="1"><stop stopColor="#fff" stopOpacity=".05" /><stop offset=".25" stopColor="#fff" stopOpacity=".4" /><stop offset=".5" stopColor="#fff" stopOpacity=".05" /><stop offset="1" stopColor="#000" stopOpacity=".3" /></linearGradient><clipPath id="air-tank"><path d="M10 58Q10 26 40 26T70 58V178q0 8-8 8H18q-8 0-8-8z" /></clipPath></defs>
        <path d="M34 8h12v6h10v7H46v7H34z" className="valve" />
        <g clipPath="url(#air-tank)"><path d="M0 0H96V196H0z" className="empty-part" /><path d={`M0 ${part(left)}q20-5 40 0t40 0V196H0z`} className="left" /><path d="M0 0H96V196H0z" fill="url(#air-shine)" /></g>
        <path d={`M70 ${part(RESERVE)}h9`} stroke="currentColor" strokeWidth="1.500" /><text x="82" y={part(RESERVE) + 3.500} fontSize="10" fill="currentColor">{RESERVE}</text>
      </svg>
      <div>
        <h2>{list.length === 1 ? "You came up with" : "You usually come up with"}</h2>
        <strong>{left} bar</strong>
        {rates.length > 0 && <p>You use about {mean(rates).toFixed(1)} bar a minute.</p>}
        {list.length > 1 && <button type="button" onClick={() => open(least)}>The least was {least.airOut} bar, {titleOf(least)} ›</button>}
      </div>
    </section>
  );
}

export const Fold = ({ name, about, value, children }: { name: string; about?: string; value: string; children: ReactNode }) => {
  const [shown, setShown] = useState(false);
  return <section><button type="button" className="land" aria-expanded={shown} onClick={() => setShown(!shown)}><b>{name}</b>{about && <small>{about}</small>}<em>{value}</em><i aria-hidden="true" /></button>{shown && <div className="land-in">{children}</div>}</section>;
};
const Bars = ({ rows }: { rows: Array<[string, number]> }) => <dl className="bars">{rows.map(([name, count]) => <div key={name}><dt>{name}</dt><dd><i style={{ width: `${(count / Math.max(...rows.map(([, many]) => many))) * 100}%` }} /><span>{count}</span></dd></div>)}</dl>;

export function QuietLines({ dives, open }: Shown) {
  const most = (of: (dive: Dive) => number | undefined, sign = 1) => dives.filter((dive) => of(dive) !== undefined).sort((a, b) => sign * (of(b)! - of(a)!) || b.date.localeCompare(a.date))[0] as Dive | undefined;
  const timed = dives.flatMap((dive) => dive.minutes || []), temps = dives.flatMap((dive) => dive.temp ?? []);
  const [longest, warm, cold, clear, busy] = [most((dive) => dive.minutes || undefined), most((dive) => dive.temp), most((dive) => dive.temp, -1), most((dive) => dive.vis), most((dive) => dive.animals.length || undefined)];
  const years = countBy(dives, (dive) => dive.date.slice(0, 4)), starts = countBy(dives, (dive) => lookOf("entry", dive.entry)?.label || "").sort((a, b) => b[1] - a[1]);
  const row = (name: string, dive: Dive | undefined, value: string) => dive && <button type="button" onClick={() => open(dive)}><b>{name}</b><span>{titleOf(dive)}, {value} ›</span></button>;
  return (
    <div className="lands">
      {timed.length > 0 && <Fold name="Time" about="under water" value={spellTime(timed.reduce((sum, one) => sum + one, 0))}>{row("The longest", longest, spellTime(longest!.minutes!))}<p><b>Usually</b><span>{Math.round(mean(timed))} min</span></p></Fold>}
      {(temps.length > 0 || clear) && <Fold name="Water" value={temps.length ? (cold!.temp === warm!.temp ? `${warm!.temp} °C` : `${cold!.temp} to ${warm!.temp} °C`) : `${clear!.vis} m clear`}>{warm && row("The warmest", warm, `${warm.temp} °C`)}{warm && cold!.temp !== warm.temp && row("The coldest", cold, `${cold!.temp} °C`)}{clear && row("The clearest", clear, `${clear.vis} m`)}</Fold>}
      {busy && <section><button type="button" className="land" onClick={() => open(busy)}><b>Most animals</b><small>{titleOf(busy)}</small><em>{busy.animals.length} {busy.animals.length === 1 ? "kind" : "kinds"} ›</em></button></section>}
      {starts.length > 0 && <Fold name="How you went in" value={starts[0][0]}><Bars rows={starts} /></Fold>}
      {years.length > 0 && <Fold name="Dives a year" value={`${years[0][1]} in ${years[0][0]}`}><Bars rows={years} /></Fold>}
    </div>
  );
}
