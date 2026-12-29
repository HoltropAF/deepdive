// The parts of the forms: choosing with one tap, a number with a step, and a list you pick from or add to.
import { type ReactNode } from "react";
import { suits, names, optionsOf, type Drawn } from "../screens/words";
import { factsOf } from "../facts";
import { alsoCalled, realName } from "../kinds";
import { Icon } from "./Icon";

// A second tap on what is chosen clears it.
export function Tiles({ field, value, onChange }: { field: Drawn; value: string; onChange: (value: string) => void }) {
  return (
    <fieldset className="tiles-field"><legend>{names[field]}</legend>
      <div>{optionsOf(field).map((option) => <button type="button" key={option.value} aria-pressed={option.value === value} onClick={() => onChange(option.value === value ? "" : option.value)}><Icon name={option.icon} size={24} />{option.label}</button>)}</div>
    </fieldset>
  );
}

export function SuitChips({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <fieldset><legend>Suit</legend><div className="chips">{suits.map((suit) => <button type="button" className={`chip ${suit === value ? "on" : ""}`} aria-pressed={suit === value} key={suit} onClick={() => onChange(suit === value ? "" : suit)}>{suit}</button>)}</div></fieldset>;
}

// Typing works too. The first tap on + starts at a likely number.
export function Stepper({ label, unit, value, first, onChange }: { label: string; unit: string; value: string; first: number; onChange: (value: string) => void }) {
  const now = Number(value.replace(",", "."));
  const step = (by: number) => {
    if (!value.trim() || !Number.isFinite(now)) return onChange(String(first));
    onChange(String(Math.max(0, by > 0 ? Math.floor(now + 1) : Math.ceil(now - 1))));
  };
  return (
    <div className="stepper">
      <label>{label}<span><input aria-label={`${label}, ${unit}`} inputMode="decimal" value={value} placeholder="–" onChange={(event) => onChange(event.target.value)} style={{ width: `${Math.max(1, value.length) * 0.62 + 0.3}em` }} /><i>{unit}</i></span></label>
      <div><button type="button" aria-label={`${label}, one less`} onClick={() => step(-1)}>−</button><button type="button" aria-label={`${label}, one more`} onClick={() => step(1)}>+</button></div>
    </div>
  );
}

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
export const has = (list: string[], name: string) => list.some((one) => same(one, name));

// An animal is also found by its other names: "whitetip", "Amphiprion", or what you called it before.
const folk: Record<string, string> = { "Loggerhead turtle": "sea turtle", "Hawksbill turtle": "sea turtle", "Green turtle": "sea turtle", "Leatherback turtle": "sea turtle", "Olive ridley turtle": "sea turtle", "Kemp's ridley turtle": "sea turtle", "Flatback turtle": "sea turtle", "Clownfish": "nemo anemonefish", "Blue tang": "dory", "Bumphead parrotfish": "humphead" };
const callings = (name: string) => { const facts = factsOf(name); return [name, facts?.kind, facts?.latin, folk[name], ...alsoCalled(name)].filter(Boolean).join(" ").toLowerCase(); };
export const fits = (name: string, wanted: string) => callings(name).includes(wanted.trim().toLowerCase());
const find = (all: string[], wanted: string) => all.find((name) => same(name, wanted)) || realName(wanted);

export function Pick({ label, hint, chosen, all, typed, setTyped, onChange, mark }: { label: string; hint: string; chosen: string[]; all: string[]; typed: string; setTyped: (value: string) => void; onChange: (list: string[]) => void; mark?: (name: string) => ReactNode }) {
  const wanted = typed.trim();
  const toggle = (name: string) => { onChange(has(chosen, name) ? chosen.filter((one) => !same(one, name)) : [...chosen, name]); setTyped(""); };
  const offered = all.filter((name) => !has(chosen, name) && fits(name, wanted)).slice(0, wanted ? 6 : 14);
  return (
    <fieldset>
      <legend>{label}</legend>
      {chosen.length > 0 && <div className="chips">{chosen.map((name) => <button type="button" className="chip on" key={name} onClick={() => toggle(name)} aria-label={`Remove ${name}`}>{mark?.(name)}{name}<Icon name="close" size={14} /></button>)}</div>}
      <input value={typed} onChange={(event) => setTyped(event.target.value)} placeholder={hint} aria-label={hint} maxLength={60}
        onKeyDown={(event) => { if (event.key === "Enter" && wanted) { event.preventDefault(); toggle(find(all, wanted)); } }} />
      <div className={`chips ${wanted ? "" : "scroll"}`}>
        {offered.map((name) => <button type="button" className="chip" key={name} onClick={() => toggle(name)}>{mark?.(name)}{name}</button>)}
        {wanted && !has([...all, ...chosen], wanted) && <button type="button" className="chip" onClick={() => toggle(wanted)}><Icon name="plus" size={16} />Add “{wanted}”</button>}
      </div>
    </fieldset>
  );
}
// What is still typed when you save counts too, so nothing gets lost.
export const withTyped = (list: string[], typed: string, all: string[]) => { const wanted = typed.trim(); return wanted && !has(list, wanted) ? [...list, find(all, wanted)] : list; };

const other = [["tank", "Tank", "Aluminium, 11 l"], ["weight", "Weights", "6 kg, just right"], ["gear", "Other gear", "Hood, gloves, a torch"]] as const;
export function GearFields({ value, put }: { value: Record<"suit" | "tank" | "weight" | "gear", string>; put: (key: "suit" | "tank" | "weight" | "gear", value: string) => void }) {
  return <><SuitChips value={value.suit} onChange={(next) => put("suit", next)} />{other.map(([key, label, hint]) => <label key={key}>{label}<input value={value[key]} onChange={(event) => put(key, event.target.value)} placeholder={hint} /></label>)}</>;
}
