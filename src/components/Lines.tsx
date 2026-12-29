// The quiet way to fill in a dive: lines, with a menu under each.
import type { ReactNode } from "react";
import { moves } from "../settings";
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

// Typing, with what you filled in before under it.
export const Typed = ({ name, value, before, hint, onChange, close }: { name: string; value: string; before: string[]; hint?: string; onChange: (value: string) => void; close: () => void }) => <>
  <input aria-label={name} value={value} onChange={(event) => onChange(event.target.value)} placeholder={hint || "Type, or pick one"} autoFocus />
  <Options list={before.slice(0, 5).map((one) => ({ value: one, label: one }))} value={value} onPick={(next) => { onChange(next); close(); }} />
</>;

export const NumberLine = ({ icon, name, unit, value, onChange }: { icon: IconName; name: string; unit: string; value: string; onChange: (value: string) => void }) => <label className="line"><span className="cell"><Icon name={icon} size={21} /><span>{name}</span><input aria-label={`${name}, ${unit}`} inputMode="decimal" value={value} placeholder="–" onChange={(event) => onChange(event.target.value)} /><em>{unit}</em></span></label>;
