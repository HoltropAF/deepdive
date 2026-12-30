// One shelf of the Library: search, filter and sort, and what is on it.
import { useState, type ReactNode } from "react";
import { choicesOf, find, fitsIn, questions, type Order, type Question, type Shelved, type Wanted } from "../library";
import { read, write } from "../storage";
import { Search } from "./Bits";
import { Segmented } from "./Choice";
import { Icon } from "./Icon";
import { Popup } from "./Popup";

const keys = Object.keys(questions) as Question[];
export function Shelf({ list, label, one, more, add, children, empty, above }: { list: Shelved[]; label: string; one: string; more: string; add?: () => void; children: (list: Shelved[]) => ReactNode; empty: string; above?: ReactNode | ((order: Order) => ReactNode) }) {
  const id = `dd-shelf-${list[0]?.kind || label}`;
  const [query, setQuery] = useState("");
  const [wanted, setWanted] = useState<Wanted>({});
  const [order, setOrder] = useState(() => read<Order>(id, "often"));
  const [asking, setAsking] = useState(false);
  const many = keys.filter((key) => wanted[key]).length;
  const found = find(list, query, wanted, order), busy = Boolean(query.trim() || many);
  return <>
    {list.length > 0 && <div className="shelf-top">
      <Search value={query} onChange={setQuery} label={label}><button type="button" className={`tune ${many ? "on" : ""}`} aria-haspopup="dialog" aria-label={`Filter and sort${many ? `, ${many} on` : ""}`} onClick={() => setAsking(true)}><Icon name="tune" size={20} />{many > 0 && <i>{many}</i>}</button></Search>
      {add && <button type="button" className="round" aria-label={`Add a ${one}`} onClick={add}><Icon name="plus" size={20} /></button>}
    </div>}
    {many > 0 && <div className="chips chosen">{keys.map((key) => wanted[key] && <button type="button" className="chip on" key={key} aria-label={`Take away ${wanted[key]}`} onClick={() => setWanted({ ...wanted, [key]: "" })}>{wanted[key]}<Icon name="close" size={14} /></button>)}</div>}
    {!busy && (typeof above === "function" ? above(order) : above)}
    {!list.length ? <><p className="empty">{empty}</p>{add && <button type="button" className="plain wide" onClick={add}><Icon name="plus" size={18} />Add a {one}</button>}</> : found.length ? children(found) : <p className="empty">Nothing fits. Take something away above.</p>}
    {asking && <Popup title="Filter and sort" onClose={() => setAsking(false)} className="wild-filter">
      <div className="questions">
        <section><h3>First in line</h3><Segmented label="Sort" value={order} options={[{ value: "often", label: "Most dives" }, { value: "new", label: "Latest" }, { value: "name", label: "A to Z" }]} onChange={(next) => { setOrder(next); write(id, next); }} /></section>
        {keys.map((key) => { const choices = choicesOf(list, key, wanted); return choices.length > (key === "extra" ? 0 : 1) && <section key={key}><h3>{questions[key]}</h3><div className={`chips ${choices.length > 8 ? "scroll" : ""}`} role="group" aria-label={questions[key]}>{choices.map(([value, count]) => { const on = wanted[key] === value; return <button type="button" key={value} className={`chip ${on ? "on" : ""}`} aria-pressed={on} disabled={!count && !on} onClick={() => setWanted({ ...wanted, [key]: on ? "" : value })}>{value}<small>{count}</small></button>; })}</div></section>; })}
      </div>
      <div className="actions"><button type="button" className="plain" disabled={!many} onClick={() => setWanted({})}>Clear</button><button type="button" className="primary" onClick={() => setAsking(false)}>{(() => { const left = list.filter((item) => fitsIn(item, wanted)).length; return left ? `Show ${left} ${left === 1 ? one : more}` : "Nothing fits"; })()}</button></div>
    </Popup>}
  </>;
}
