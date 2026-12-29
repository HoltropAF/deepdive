// The gear you used, hung out to dry. Tap a piece to count what you used.
import { useState } from "react";
import { countBy, type Dive } from "../dives";
import { Belt, Fin, KitPaint, Mask, Suit, Tank } from "../scenes/Kit";

const kilos = (dive: Dive) => dive.weight.match(/(\d+(?:[.,]\d+)?)\s*(?:kg|kilo)/i)?.[1].replace(",", ".") || "";
const pieces: Array<[name: string, of: (dive: Dive) => string]> = [["suit", (dive) => (dive.suit === "none" ? "no suit" : dive.suit)], ["tank", (dive) => dive.tank], ["weights", (dive) => kilos(dive) && `${kilos(dive)} kg`]];

export function Rack({ dives }: { dives: Dive[] }) {
  const lists = pieces.map(([name, of]) => ({ name, rows: countBy(dives, of).sort((a, b) => b[1] - a[1]) }));
  const [chosen, setChosen] = useState("");
  const shown = lists.find((one) => one.name === chosen && one.rows.length) || lists.find((one) => one.rows.length);
  if (!shown) return null;
  const amounts = lists[2].rows.map(([value]) => parseFloat(value));
  const low = Math.min(...amounts), high = Math.max(...amounts);
  const top = (name: string, rows: Array<[string, number]>) => (!rows.length ? "–" : name === "weights" && low !== high ? `${low} to ${high} kg` : rows[0][0]);
  return (
    <section className="chart-card">
      <h2>Your gear</h2>
      <div className="rack">
        <svg viewBox="0 0 340 206" aria-hidden="true">
          <KitPaint />
          <rect width="340" height="206" fill="url(#kit-sky)" /><path d="M0 128q40-6 85 0t85 0 85 0 85 0v90H0z" fill="#2f7685" /><path d="M0 186q80-16 170-6t170-4v30H0z" fill="url(#kit-sand)" />
          <path d="M18 34v172M322 34v172" stroke="url(#kit-wood)" strokeWidth="8" strokeLinecap="round" /><path d="M8 42h324" stroke="#a07d60" strokeWidth="6" strokeLinecap="round" />
          <g className="hung"><path d="M65 45v9M65 54q-22 5-26 14h52q-4-9-26-14z" stroke="#d8e6e9" strokeWidth="2.5" fill="none" /><g transform="translate(65 108)"><Suit name={lists[0].rows[0]?.[0]} /></g></g>
          <g className="hung"><path d="M146 67l1-22M194 67l-1-22" stroke="#22383f" strokeWidth="3" /><g transform="translate(170 76) scale(.92)"><Mask /></g></g><g transform="translate(170 150) scale(.92)"><Tank name={lists[1].rows[0]?.[0]} /></g>
          <g className="hung"><path d="M242 86l-3-41M308 86l3-41" stroke="#22383f" strokeWidth="4" /><g transform="translate(275 88) scale(.8)"><Belt /></g></g><g transform="translate(262 160) scale(.9) rotate(-4)"><Fin /></g><g transform="translate(290 160) scale(-.9 .9) rotate(-4)"><Fin /></g>
        </svg>
        <div className="rack-gear">{lists.map(({ name, rows }) => <button type="button" key={name} aria-pressed={name === shown.name} disabled={!rows.length} onClick={() => setChosen(name)}><b>{top(name, rows).replace(/(\d) (?=l\b|kg)/g, "$1\u00a0")}</b><small>{name}</small></button>)}</div>
      </div>
      <dl className="used">{shown.rows.slice(0, 6).map(([value, count]) => <div key={value}><dt>{value}</dt><dd>{count} {count === 1 ? "dive" : "dives"}</dd></div>)}</dl>
    </section>
  );
}
