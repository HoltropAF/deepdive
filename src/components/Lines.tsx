// The quiet way to fill in a dive: lines, with a menu under each.
import { useRef, useState, type ReactNode } from "react";
import { nobodies, peopleOf } from "../cards";
import { offers, plain } from "../names";
import { moves } from "../settings";
import { modulesNow, refresherNow, sameModule, type Agency, type Course } from "../training";
import { Icon, type IconName } from "./Icon";

// A menu at the bottom of the screen slides into view, with room for the button below it.
const bringUp = (menu: HTMLDivElement | null) => menu?.scrollIntoView({ block: "nearest", behavior: moves() ? "smooth" : "auto" });

// What it is on the left, your answer on the right. A tap opens the menu below it; choosing closes it again.
export function Line({ id, icon, name, value, open, setOpen, children }: { id: string; icon: IconName; name: string; value: string; open: string; setOpen: (id: string) => void; children: ReactNode }) {
  const shown = open === id;
  return (
    <div className={`line ${shown ? "shown" : ""}`} data-line={id}>
      <button type="button" aria-expanded={shown} aria-label={`${name}: ${value || "not filled in"}`} onClick={() => setOpen(shown ? "" : id)}><Icon name={icon} size={21} /><span>{name}</span><b className={value ? "" : "none"}>{value || "add"}</b><i aria-hidden="true" /></button>
      {shown && <div className="menu" ref={bringUp} onKeyDown={(event) => { if (event.key === "Enter" && event.target instanceof HTMLInputElement) { event.preventDefault(); setOpen(""); } }}>{children}</div>}
    </div>
  );
}

// One answer from a list. A second tap on it takes it away.
export const Options = ({ list, value, onPick }: { list: Array<{ value: string; label: string; icon?: IconName }>; value: string; onPick: (value: string) => void }) => <>{list.map((one) => <button type="button" className="option" key={one.value} aria-pressed={one.value === value} onClick={() => onPick(one.value === value ? "" : one.value)}>{one.icon && <Icon name={one.icon} size={20} />}{one.label}</button>)}</>;

// What fits while you type: a name you used before, the one you probably meant, or this new one.
export function Names({ value, known, more = [], onPick, keep }: { value: string; known: string[]; more?: string[]; onPick: (value: string) => void; keep?: () => void }) {
  const mine = offers(value, known), typed = value.trim();
  const { names, guess } = mine.names.length && !mine.guess ? mine : typed && !mine.guess ? offers(value, more) : mine;
  const isNew = typed && ![...known, ...names].some((name) => plain(name) === plain(typed));
  return <>
    {guess && <p className="guess">Did you mean</p>}
    <Options list={names.map((name) => ({ value: name, label: name }))} value={names.find((name) => plain(name) === plain(value)) || ""} onPick={onPick} />
    {isNew && keep && <button type="button" className="option new" onClick={keep}><Icon name="plus" size={18} />{guess ? "No, it is" : "New:"} “{typed}”</button>}
  </>;
}

// Typing, with what you filled in before under it.
export const Typed = ({ name, value, known, more, hint, onChange, close, keep }: { name: string; value: string; known: string[]; more?: string[]; hint?: string; onChange: (value: string) => void; close: () => void; keep: () => void }) => <>
  <input aria-label={name} value={value} onChange={(event) => onChange(event.target.value)} placeholder={hint || "Type, or pick one"} autoFocus autoComplete="off" />
  <Names value={value} known={known} more={more} onPick={(next) => { onChange(next); close(); }} keep={() => { keep(); close(); }} />
</>;

// What you trained: first what the course always has, then the popular ones, and the rest behind one tap.
export function Modules({ value, course, agency, had, mine = [], onPick, close }: { mine?: string[]; value: string; course?: Course; agency?: Agency; had: string[]; onPick: (name: string) => void; close: () => void }) {
  const [typed, setTyped] = useState("");
  const [all, setAll] = useState(false);
  const left = [...new Set([...(value ? [value] : []), ...(course ? [] : [refresherNow().name]), ...modulesNow(agency), ...mine])].filter((name) => name === value || !had.some((one) => sameModule(one, name)));
  const list = typed.trim() ? left.filter((name) => plain(name).includes(plain(typed))) : all ? left : left.slice(0, 7);
  const isNew = typed.trim() && !left.some((name) => plain(name) === plain(typed)), field = useRef<HTMLInputElement>(null);
  return <>
    <input ref={field} aria-label="Module" maxLength={80} value={typed} onChange={(event) => setTyped(event.target.value)} placeholder="Type any module, or pick one" autoComplete="off" onKeyDown={(event) => { if (event.key === "Enter" && typed.trim()) onPick(list[0] || typed.trim()); }} />
    {!typed && <button type="button" className="option new" onClick={() => field.current?.focus()}><Icon name="pen" size={18} />Add your own: type its name</button>}
    <Options list={list.map((name) => ({ value: name, label: course?.fixed?.includes(name) ? `${name}, always part of it` : name }))} value={value} onPick={onPick} />
    {isNew && <button type="button" className="option new" onClick={() => { onPick(typed.trim()); close(); }}><Icon name="plus" size={18} />Add “{typed.trim()}”</button>}
    {!typed && !all && left.length > 7 && <button type="button" className="option" onClick={() => setAll(true)}><Icon name="plus" size={18} />{left.length - 7} more</button>}
  </>;
}

// Who came along: one, more, or somebody whose name you never got.
export function People({ value, known, onChange, close }: { value: string; known: string[]; onChange: (value: string) => void; close: () => void }) {
  const [typed, setTyped] = useState("");
  const [chosen, setChosen] = useState(() => peopleOf(value));
  const put = (list: string[], text = "") => { setChosen(list); setTyped(text); onChange([...list, ...(list.some((name) => plain(name) === plain(text)) ? [] : [text.trim()])].filter(Boolean).join(", ")); };
  const has = (name: string) => chosen.some((one) => plain(one) === plain(name));
  const toggle = (name: string) => put(has(name) ? chosen.filter((one) => plain(one) !== plain(name)) : [...chosen, name]);
  const own = known.filter((name) => !nobodies.some((one) => plain(one) === plain(name)));
  const { names, guess } = offers(typed, own.filter((name) => !typed || !has(name)));
  const isNew = typed.trim() && !own.some((name) => plain(name) === plain(typed));
  return <>
    <input aria-label="Buddy" value={typed} onChange={(event) => put(chosen, event.target.value)} placeholder="Tick everyone, or type a name" autoFocus autoComplete="off" />
    {guess && <p className="guess">Did you mean</p>}
    {[...new Set([...(typed ? [] : chosen.filter((name) => !nobodies.includes(name))), ...names])].map((name) => <button type="button" className="option" key={name} aria-pressed={has(name)} onClick={() => toggle(name)}><Icon name="buddy" size={20} />{name}<i className="tick" aria-hidden="true" /></button>)}
    {isNew && <button type="button" className="option new" onClick={() => put([...chosen, typed.trim()])}><Icon name="plus" size={18} />{guess ? "No, it is" : "New:"} “{typed.trim()}”</button>}
    {!typed && nobodies.map((name) => <button type="button" className="option" key={name} aria-pressed={has(name)} onClick={() => toggle(name)}><Icon name={name === "A group" ? "buddy" : "other"} size={20} />{name}<i className="tick" aria-hidden="true" /></button>)}
    <button type="button" className="primary done" onClick={close}>{chosen.length > 1 ? `Done, ${chosen.length} together` : "Done"}</button>
  </>;
}

// A small question under a line. Nothing happens when you leave it.
export const Hint = ({ children, yes, onYes, onNo }: { children: ReactNode; yes: string; onYes: () => void; onNo: () => void }) => <div className="hint-row" role="status"><p>{children}</p><button type="button" className="yes" onClick={onYes}>{yes}</button><button type="button" onClick={onNo}>No</button></div>;

export const NumberLine = ({ icon, name, unit, value, onChange }: { icon: IconName; name: string; unit: string; value: string; onChange: (value: string) => void }) => <label className="line"><span className="cell"><Icon name={icon} size={21} /><span>{name}</span><input aria-label={`${name}, ${unit}`} inputMode="decimal" value={value} placeholder="–" onChange={(event) => onChange(event.target.value)} /><em>{unit}</em></span></label>;
