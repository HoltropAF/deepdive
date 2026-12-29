// Small pieces that more than one screen uses.
import type { ReactNode } from "react";
import { spellDate, spellTime, titleOf, type Dive } from "../dives";
import { pictureOf } from "../wildlife";
import { Face } from "./Face";
import { Icon } from "./Icon";

export function Search({ value, onChange, label, autoFocus, children }: { value: string; onChange: (value: string) => void; label: string; autoFocus?: boolean; children?: ReactNode }) {
  return (
    <label className="search">
      <Icon name="search" size={18} />
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={label} aria-label={label} autoFocus={autoFocus} />
      {value && <button type="button" onClick={() => onChange("")} aria-label="Clear"><Icon name="close" size={18} /></button>}
      {children}
    </label>
  );
}

// The picture of an animal, or its first letter when there is none.
export function Animal({ name }: { name: string }) {
  const picture = pictureOf(name);
  return <span className="animal" aria-hidden="true">{picture ? <img src={picture} alt="" /> : name[0]?.toUpperCase()}</span>;
}

export function DiveCard({ dive, number, open }: { dive: Dive; number?: number; open: (dive: Dive) => void }) {
  const face = dive.animals.find(pictureOf) || dive.animals[0];
  return (
    <button type="button" className="dive-card" onClick={() => open(dive)}>
      <span className="dive-face">{face ? <Animal name={face} /> : <Icon name="wave" size={30} />}</span>
      <span className="dive-copy">
        <span className="dive-top"><b>{titleOf(dive)}</b>{dive.feel && <Face feel={dive.feel} size={26} />}</span>
        <small>{number ? `Dive ${number} · ` : ""}{spellDate(dive.date)}</small>
        <small>{[dive.area !== titleOf(dive) && dive.area, dive.depth !== undefined && `${dive.depth} m`, dive.minutes !== undefined && spellTime(dive.minutes)].filter(Boolean).join(" · ")}</small>
      </span>
    </button>
  );
}
