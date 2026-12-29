import { useState } from "react";
import { AnimalCard } from "../components/AnimalCard";
import { Animal } from "../components/Bits";
import { Dialog } from "../components/Dialog";
import { Face } from "../components/Face";
import { Icon } from "../components/Icon";
import { PhotoStrip } from "../components/Photos";
import { ShareDive } from "../components/ShareDive";
import { Stamp } from "../components/Stamp";
import { Profile } from "../components/Water";
import { spellDate, spellTime, titleOf, type Dive } from "../dives";
import type { Log } from "../useLog";
import { Scene } from "../scenes/Scene";
import { backdropOf, hasLights, placeOf } from "../scenes/places";
import { feelings, gearOf, lookOf } from "./words";
import { isLight } from "../wildlife";

export function DiveSheet({ log, dive, close, edit, remove, openGroup, show }: { log: Log; dive: Dive; close: () => void; edit: () => void; remove: () => void; openGroup: (id: string) => void; show: (dive: Dive) => void }) {
  const [card, setCard] = useState("");
  const [sharing, setSharing] = useState(false);
  const metOn = (name: string) => log.animals.find((animal) => animal.name.toLowerCase() === name.toLowerCase())?.dives || [];
  const group = log.groups.find((one) => one.id === dive.group);
  const mates = group ? log.dives.filter((one) => one.group === group.id).reverse() : [];
  const number = log.numbers.get(dive.id);
  // The first time without a guide is worth a mark, when there were dives with one before it.
  const oldest = [...log.dives].reverse();
  const alone = dive.led === "own" && oldest.find((one) => one.led === "own")?.id === dive.id && oldest[0].id !== dive.id;
  const three = [[dive.minutes !== undefined && spellTime(dive.minutes), "under water"], [lookOf("sight", dive.sight)?.label || (dive.vis !== undefined && `${dive.vis} m`), "visibility"], [lookOf("current", dive.current)?.label, "current"]].filter(([value]) => value);
  const signs = (["entry", "weather", "waves", "swell"] as const).flatMap((field) => { const look = lookOf(field, dive[field]); return look ? [{ icon: look.icon, label: field === "waves" ? `${look.label === "none" ? "no" : look.label} waves` : field === "swell" ? `${look.label === "none" ? "no" : look.label} swell` : look.label }] : []; });
  const used = dive.airIn !== undefined && dive.airOut !== undefined && dive.airIn > dive.airOut ? `, ${dive.airIn - dive.airOut} used` : "";
  const lines: Array<[string, string | undefined | false]> = [
    ["With", [dive.buddy, dive.led === "guide" && (dive.buddy ? "with a guide" : "a guide")].filter(Boolean).join(", ")], ["School", dive.school !== titleOf(dive) && dive.school], ["Gear", gearOf(dive)],
    ["Tank", (dive.airIn !== undefined || dive.airOut !== undefined) && `${dive.airIn ?? "?"} → ${dive.airOut ?? "?"} bar${used}`],
    ["Water", dive.temp !== undefined && `${dive.temp} °C`], ["Could see", Boolean(dive.sight) && dive.vis !== undefined && `${dive.vis} m`], ["Started at", dive.time],
  ];
  const known = lines.filter(([, value]) => value);
  return (
    <div className="backdrop" onClick={close}>
      <Dialog as="article" className={`sheet wet ${dive.night ? "night" : ""}`} onClose={close} aria-label={titleOf(dive)}>
        <header className="water with-scene">
          <button type="button" className="close share" onClick={() => setSharing(true)} aria-label="Share this dive"><Icon name="share" size={19} /></button>
          <button type="button" className="close" onClick={close} aria-label="Close"><Icon name="close" size={18} /></button>
          <Scene place={placeOf([dive], group)} tall={backdropOf(dive, group)} lights={hasLights(dive)} animals={dive.animals.filter((name) => !isLight(name)).slice(3)}>{group && <Stamp group={group} dives={mates} />}</Scene>
          <p className="over">{number ? `Dive ${number} · ` : ""}{spellDate(dive.date)}{dive.example && " · example"}</p>
          <h1>{titleOf(dive)}</h1>
          {dive.area && dive.area !== titleOf(dive) && <p className="sub">{dive.area}</p>}
          <div className="badges">
            {group && <button type="button" onClick={() => openGroup(group.id)}><Icon name={group.kind} size={17} />{group.name} · {mates.findIndex((one) => one.id === dive.id) + 1} of {mates.length}</button>}
            {dive.night && <span><Icon name="moon" size={16} />Night dive</span>}
            {alone && <span><Icon name="star" size={17} />First without a guide</span>}
          </div>
          <Profile key={dive.id} dive={dive} often={(name) => metOn(name).length} choose={setCard} />
          {three.length > 0 && <dl className="three">{three.map(([value, name]) => <div key={String(name)}><dd>{value}</dd><dt>{name}</dt></div>)}</dl>}
        </header>
        <div className="below">
          {(dive.feel || dive.note) && <div className="felt">{dive.feel && <Face feel={dive.feel} size={70} />}<p className={dive.note.length > 60 || !dive.note ? "long" : ""}>{dive.note || `It was ${feelings[dive.feel]}.`}</p></div>}
          <PhotoStrip names={dive.photos} />
          {signs.length > 0 && <div className="signs">{signs.map(({ icon, label }) => <span key={label}><Icon name={icon} />{label}</span>)}</div>}
          {dive.animals.length > 0 && <><h2>Met down there</h2><div className="often wrap">{dive.animals.map((name) => <button type="button" key={name} onClick={() => setCard(name)}><Animal name={name} /><b>{name}</b></button>)}</div></>}
          {dive.skills.length > 0 && <><h2>Learned on this dive</h2><ul className="skills">{dive.skills.map((name) => <li key={name}><Icon name="done" size={15} />{name}</li>)}</ul></>}
          {known.length > 0 && <dl className="lines">{known.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>}
          <div className="actions"><button type="button" className="plain danger" onClick={remove}>Delete</button><button type="button" className="primary" onClick={edit}>Edit</button></div>
        </div>
      </Dialog>
      {sharing && <div onClick={(event) => event.stopPropagation()}><ShareDive log={log} dive={dive} close={() => setSharing(false)} /></div>}
      {card && <div onClick={(event) => event.stopPropagation()}><AnimalCard name={card} log={log} close={() => setCard("")} open={(other) => { setCard(""); if (other.id !== dive.id) show(other); }} /></div>}
    </div>
  );
}
