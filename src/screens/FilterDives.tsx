import { Segmented } from "../components/Choice";
import { Icon } from "../components/Icon";
import { Popup } from "../components/Popup";
import type { Dive } from "../dives";
import { columns, kinds, nameOfChoice, passes, valueOf, type Picked, type Sort } from "./DiveTable";

const questions = { night: "Day or night", led: "Guide", entry: "Went in from" };
// Filter and sort in Logs, behind one small button: what comes first, and which dives you want to see. The table sorts on a column, the trips by date.
export function FilterDives({ dives, picked, setPicked, sort, setSort, up, setUp, close }: { dives: Dive[]; picked: Picked; setPicked: (picked: Picked) => void; sort?: Sort; setSort: (sort: Sort) => void; up: boolean; setUp: (up: boolean) => void; close: () => void }) {
  const left = dives.filter((dive) => passes(dive, picked)).length, many = kinds.some((kind) => picked[kind]);
  return (
    <Popup title="Filter and sort" onClose={close} className="wild-filter">
      <div className="questions">
        <section><h3>First in line</h3>{sort ? <Segmented label="Sort" value={sort.by} options={columns.map(([by, name]) => ({ value: by, label: by === "date" ? "Latest" : by === "depth" ? "Deepest" : name === "Time" ? "Longest" : name }))} onChange={(by) => setSort({ by, up: false })} /> : <Segmented label="Sort" value={up ? "old" : "new"} options={[{ value: "new", label: "Latest" }, { value: "old", label: "Oldest" }]} onChange={(next) => setUp(next === "old")} />}</section>
        {kinds.map((kind) => {
          // What is the same for every dive has nothing to filter.
          const values = [...new Set(dives.map((dive) => valueOf(dive, kind)))].filter((value) => value && dives.some((dive) => valueOf(dive, kind) !== value));
          return values.length > 0 && <section key={kind}><h3>{questions[kind]}</h3><div className="chips" role="group" aria-label={questions[kind]}>{values.map((value) => {
            const on = picked[kind] === value, name = nameOfChoice(value);
            return <button type="button" className={`chip ${on ? "on" : ""}`} key={value} aria-pressed={on} disabled={!on && !dives.some((dive) => passes(dive, { ...picked, [kind]: value }))} onClick={() => setPicked({ ...picked, [kind]: on ? undefined : value })}>{name}</button>;
          })}</div></section>;
        })}
      </div>
      <div className="actions"><button type="button" className="plain" disabled={!many} onClick={() => setPicked({})}>Clear</button><button type="button" className="primary" onClick={close}>{left ? `Show ${left} ${left === 1 ? "dive" : "dives"}` : "Nothing fits"}</button></div>
    </Popup>
  );
}
export const ChosenDives = ({ picked, setPicked }: { picked: Picked; setPicked: (picked: Picked) => void }) => <>{kinds.some((kind) => picked[kind]) && <div className="chips chosen">{kinds.map((kind) => picked[kind] && <button type="button" className="chip on" key={kind} aria-label={`Take away ${nameOfChoice(picked[kind])}`} onClick={() => setPicked({ ...picked, [kind]: undefined })}>{nameOfChoice(picked[kind])}<Icon name="close" size={14} /></button>)}</div>}</>;
export const pickedMany = (picked: Picked) => kinds.filter((kind) => picked[kind]).length;
