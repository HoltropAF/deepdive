// Filter and sort of Wildlife: one button, one sheet with every question, and what you chose as chips you can take away.
import { useState } from "react";
import { factsOf, states } from "../facts";
import { familyOf } from "../families";
import { titles, zoneOf } from "../scenes/Reef";
import { activeOf } from "../spots";
import { Segmented } from "./Choice";
import { Icon } from "./Icon";
import { Popup } from "./Popup";

const risk = ["VU", "EN", "CR"];
const questions = {
  where: { name: "Where it lives", of: (name: string) => [titles[zoneOf(name)]] },
  active: { name: "When it is active", of: (name: string) => [{ night: "At night", day: "By day" }[activeOf(name)!] || ""] },
  status: { name: "Red List", of: (name: string) => { const state = factsOf(name)?.state; return state ? [risk.includes(state) ? "Threatened" : "", states[state]] : [""]; } },
  group: { name: "Group", of: (name: string) => [familyOf(name) || ""] },
};
type Question = keyof typeof questions;
const all = Object.keys(questions) as Question[];
export type Wanted = Partial<Record<Question, string>>;
export type Order = "often" | "new" | "name";
const order = ["Threatened", ...Object.values(titles), "By day", "At night", ...Object.values(states)];
export const matches = (name: string, wanted: Wanted, except?: Question) => all.every((key) => key === except || !wanted[key] || questions[key].of(name).includes(wanted[key]));

type Props = { names: string[]; wanted: Wanted; setWanted: (next: Wanted) => void; sort?: Order; setSort: (next: Order) => void };
export function FilterButton({ names, wanted, setWanted, sort, setSort }: Props) {
  const [open, setOpen] = useState(false);
  const many = all.filter((key) => wanted[key]).length;
  const left = names.filter((name) => matches(name, wanted)).length;
  // How many there are of every answer, with the other questions as you left them.
  const options = (key: Question) => {
    const counts = new Map<string, number>();
    for (const name of names) for (const one of questions[key].of(name)) if (one) counts.set(one, (counts.get(one) || 0) + Number(matches(name, wanted, key)));
    return [...counts].sort(([a], [b]) => order.indexOf(a) - order.indexOf(b) || a.localeCompare(b));
  };
  return (
    <>
      <button type="button" className={`tune ${many ? "on" : ""}`} aria-haspopup="dialog" aria-label={`${sort ? "Filter and sort" : "Filter"}${many ? `, ${many} on` : ""}`} onClick={() => setOpen(true)}><Icon name="tune" size={20} />{many > 0 && <i>{many}</i>}</button>
      {open && <Popup title={sort ? "Filter and sort" : "Filter"} onClose={() => setOpen(false)} className="wild-filter">
        <div className="questions">
        {sort && <section><h3>First in line</h3><Segmented label="Sort" value={sort} options={[{ value: "often", label: "Met most" }, { value: "new", label: "Met last" }, { value: "name", label: "A to Z" }]} onChange={setSort} /></section>}
        {all.map((key) => { const list = options(key); return list.length > 1 && (
          <section key={key}><h3>{questions[key].name}</h3>
            <div className={`chips ${list.length > 8 ? "scroll" : ""}`} role="group" aria-label={questions[key].name}>{list.map(([value, count]) => { const on = wanted[key] === value; return <button type="button" key={value} className={`chip ${on ? "on" : ""}`} aria-pressed={on} disabled={!count && !on} onClick={() => setWanted({ ...wanted, [key]: on ? "" : value })}>{value}<small>{count}</small></button>; })}</div>
          </section>
        ); })}
        </div>
        <div className="actions"><button type="button" className="plain" disabled={!many} onClick={() => setWanted({})}>Clear</button><button type="button" className="primary" onClick={() => setOpen(false)}>{left ? `Show ${left} ${left === 1 ? "kind" : "kinds"}` : "Nobody fits"}</button></div>
      </Popup>}
    </>
  );
}

export const Chosen = ({ wanted, setWanted }: Pick<Props, "wanted" | "setWanted">) => all.some((key) => wanted[key]) ? (
  <div className="chips chosen">{all.map((key) => wanted[key] && <button type="button" className="chip on" key={key} aria-label={`Take away ${wanted[key]}`} onClick={() => setWanted({ ...wanted, [key]: "" })}>{wanted[key]}<Icon name="close" size={14} /></button>)}</div>
) : null;
