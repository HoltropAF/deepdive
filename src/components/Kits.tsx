// Gear: what you usually have in warm, cool and cold water. Tap a card for every weight, suit and tank you used there.
import { useState } from "react";
import { spellDate, titleOf, type Dive } from "../dives";
import { isEmpty, kitOf, parts, waters, type Kit, type Used, type Water } from "../kits";
import { Belt, KitPaint, Mask, Suit, Tank } from "../scenes/Kit";
import { suits } from "../screens/words";
import type { Log } from "../useLog";
import { Segmented } from "./Choice";
import { Icon } from "./Icon";
import { Popup } from "./Popup";

const names = { suit: "suit", weight: "weights", tank: "tank", gear: "other gear" };
const said = (part: (typeof parts)[number], value: string) => (part === "suit" ? (value === "none" ? "No suit" : /mm|dry/.test(value) ? `${value[0].toUpperCase()}${value.slice(1)} suit` : value[0].toUpperCase() + value.slice(1)) : part === "weight" ? value.replace(/^([\d.,]+(?: to [\d.,]+)?\s*kg)$/, "$1 of weight") : part === "tank" ? (/tank|cylinder/i.test(value) ? value : `${value} tank`) : value);
const count = (many: number) => `${many} ${many === 1 ? "dive" : "dives"}`;

export function Kits({ log, open }: { log: Log; open: (dive: Dive) => void }) {
  const [chosen, setChosen] = useState<Water>();
  const [setting, setSetting] = useState(false);
  const all = waters.map(([water, name, about]) => ({ water, name, about, ...kitOf(water, log.dives, log.profile.kits) }));
  const shown = all.filter((one) => one.dives.length || !isEmpty(one.kit)).sort((a, b) => b.dives.length - a.dives.length), rest = all.filter((one) => one.water !== "any" && !shown.includes(one));
  const one = all.find(({ water }) => water === chosen);
  const pick = (water: Water, empty: boolean) => { setChosen(water); setSetting(empty); };
  return <>
    <svg width="0" height="0" className="kit-paint" aria-hidden="true"><KitPaint /></svg>
    <div className="kits">{shown.map(({ water, name, dives, temps, kit }) => {
      const missing = parts.filter((part) => part !== "gear" && !kit[part]);
      return (
        <button type="button" key={water} data-water={water} onClick={() => pick(water, !dives.length)}>
          <svg viewBox="0 0 150 150" aria-hidden="true"><g transform="translate(50 82) scale(.95)"><Suit name={kit.suit === "none" ? "shorty" : kit.suit || "3 mm"} /></g><g transform="translate(119 100) scale(.74)"><Tank name={kit.tank} /></g><g transform="translate(118 26) scale(.62)"><Mask /></g><g transform="translate(118 47) scale(.42)"><Belt /></g></svg>
          <b>{name}</b>
          <small>{[dives.length > 0 && count(dives.length), temps ? (temps[0] === temps[1] ? `${temps[0]} °C` : `${temps[0]} to ${temps[1]} °C`) : dives.length > 0 && shown.length > 1 && "without a temperature"].filter(Boolean).join(", ") || "Not dived yet"}</small>
          <span>{parts.map((part) => kit[part] && <i key={part}>{said(part, kit[part])}</i>)}{missing.length > 0 && <em><Icon name="plus" size={14} />{missing.map((part) => names[part]).join(", ").replace(/, ([^,]+)$/, " and $1")}</em>}</span>
        </button>
      );
    })}</div>
    {rest.length > 0 && <div className="chips more-water">{rest.map(({ water, name }) => <button type="button" className="chip" key={water} onClick={() => pick(water, true)}><Icon name="plus" size={14} />{name}</button>)}</div>}
    {one && !setting && <Details key={one.water} name={one.name} dives={one.dives.length} used={one.used} open={(dive) => { setChosen(undefined); open(dive); }} set={() => setSetting(true)} close={() => setChosen(undefined)} />}
    {one && setting && <Setting key={one.water} name={one.name} about={one.about} found={one.found} own={log.profile.kits?.[one.water] || {}} close={() => setChosen(undefined)} save={(kit) => { log.setProfile({ ...log.profile, kits: { ...log.profile.kits, [one.water]: kit } }); setChosen(undefined); }} />}
  </>;
}

const tabs = [{ value: "weight", label: "Weights" }, { value: "suit", label: "Suit" }, { value: "tank", label: "Tank" }, { value: "gear", label: "Other" }] as const;
type Part = (typeof tabs)[number]["value"];
function Details({ name, dives, used, open, set, close }: { name: string; dives: number; used: (part: Part) => Used[]; open: (dive: Dive) => void; set: () => void; close: () => void }) {
  const [part, setPart] = useState<Part>("weight");
  const [shown, setShown] = useState("");
  const list = used(part), said = new Set(list.flatMap((one) => one.dives.map(({ dive }) => dive.id))).size;
  return (
    <Popup title={name} onClose={close} className="kit-card">
      <Segmented label="Gear" value={part} options={[...tabs]} onChange={(next) => { setPart(next); setShown(""); }} />
      <div className="kit-used">{list.map(({ value, dives: those }) => { const felt = [...new Set(those.map((one) => one.felt).filter(Boolean))].join(", "); return (
        <section key={value}>
          <button type="button" className="land" aria-expanded={shown === value} onClick={() => setShown(shown === value ? "" : value)}><b>{value === "none" ? "No suit" : value}</b>{felt && <small>{felt}</small>}<em>{count(those.length)}</em><i aria-hidden="true" /></button>
          {shown === value && <div className="land-in">{those.map(({ dive, felt: how }) => <button type="button" key={dive.id} onClick={() => open(dive)}><b>{titleOf(dive)}</b><span>{[how, part === "weight" && dive.suit && dive.suit !== "none" && dive.suit, spellDate(dive.date)].filter(Boolean).join(" · ")}</span></button>)}</div>}
        </section>
      ); })}</div>
      <p className="tip">{said ? (said < dives ? `Filled in at ${said} of ${count(dives)}.` : `Filled in at all ${count(dives)}.`) : "Not filled in at any dive here yet."}</p>
      <div className="actions"><button type="button" className="plain" onClick={set}>Set it yourself</button><button type="button" className="primary" onClick={close}>Close</button></div>
    </Popup>
  );
}

const hints = { weight: "6 kg", tank: "Aluminium, 11 l", gear: "Own mask, fins, a torch" };
function Setting({ name, about, found, own, save, close }: { name: string; about: string; found: Kit; own: Partial<Kit>; save: (kit: Partial<Kit>) => void; close: () => void }) {
  const [kit, setKit] = useState(own);
  const suit = kit.suit ?? found.suit;
  return (
    <Popup title={name} onClose={close} className="form">
      <p className="sub">What you usually have, {about}. What you leave empty comes from your dives.</p>
      <div className="chips" role="group" aria-label="Suit">{suits.map((one) => <button type="button" className={`chip ${one === suit ? "on" : ""}`} key={one} aria-pressed={one === suit} onClick={() => setKit({ ...kit, suit: one === kit.suit ? undefined : one })}>{one === "none" ? "no suit" : one}</button>)}</div>
      {(["weight", "tank", "gear"] as const).map((part) => <label key={part}>{names[part][0].toUpperCase() + names[part].slice(1)}<input value={kit[part] || ""} placeholder={found[part] || hints[part]} maxLength={part === "gear" ? 400 : 60} onChange={(event) => setKit({ ...kit, [part]: event.target.value })} /></label>)}
      <div className="actions"><button type="button" className="plain" onClick={close}>Cancel</button><button type="button" className="primary" onClick={() => save(kit)}>Save</button></div>
    </Popup>
  );
}
