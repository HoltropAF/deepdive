import { useState } from "react";
import { Switch } from "../components/Choice";
import { AnimalCard } from "../components/AnimalCard";
import { Animal } from "../components/Bits";
import { SawForm } from "../components/SawForm";
import { Dialog } from "../components/Dialog";
import { Icon, type IconName } from "../components/Icon";
import { Popup } from "../components/Popup";
import { Stamp } from "../components/Stamp";
import { Stairs } from "../components/Water";
import { buddiesOf, spellDate, spellSpan, spellTime, titleOf, type Dive, type Group } from "../dives";
import type { Log } from "../useLog";
import { Scene } from "../scenes/Scene";
import { hasLights, placeOf } from "../scenes/places";
import { courseOf, limitOf, modulesOf, sameModule } from "../training";
import { lookOf, nameInGroup } from "./words";

export function GroupSheet({ log, group, close, open, add, edit }: { log: Log; group: Group; close: () => void; open: (dive: Dive) => void; add: () => void; edit: () => void }) {
  const [all, setAll] = useState(false);
  const [card, setCard] = useState("");
  const seen = log.sightings.filter((one) => one.group === group.id);
  const [asking, setAsking] = useState<"" | "delete" | "gather" | "saw">("");
  const [picked, setPicked] = useState<string[]>([]);
  const dives = log.dives.filter((dive) => dive.group === group.id).reverse();
  const loose = log.dives.filter((dive) => !dive.group);
  const minutes = dives.reduce((sum, dive) => sum + (dive.minutes || 0), 0);
  const deepest = Math.max(0, ...dives.map((dive) => dive.depth || 0));
  const skills = [...new Map(dives.flatMap((dive) => dive.skills).map((name) => [name.toLowerCase(), name])).values()];
  const course = group.kind === "course" ? courseOf(group) : undefined, done = modulesOf(dives);
  // What a course always has, then what you chose, then the places that are still open.
  const fixed = (course?.fixed || []).map((name) => ({ name, dive: done.find((one) => sameModule(one.name, name))?.dive }));
  const chosen: Array<{ name: string; dive?: Dive }> = done.filter((one) => !fixed.some(({ name }) => sameModule(one.name, name)));
  const parts = [...fixed, ...chosen, ...Array.from({ length: Math.max(0, (course?.modules || 0) - fixed.length - chosen.length) }, () => ({ name: "", dive: undefined }))];
  const buddies = buddiesOf([group, ...dives]);
  const same: Array<[IconName, string, string]> = [["school", "School", group.school], [lookOf("entry", group.entry)?.icon || "shore", "Went in from", lookOf("entry", group.entry)?.label || ""], ["suit", "Suit", group.suit], ["tank", "Tank", group.tank], ["weight", "Weights", group.weight], ["buddy", buddies.length > 1 ? "Buddies" : "Buddy", buddies.join(", ")], ...(group.gear ? [["plus", "Other gear", group.gear] as [IconName, string, string]] : [])];
  return (
    <div className="backdrop" onClick={close}>
      <Dialog as="article" className="sheet wet" onClose={close} aria-label={group.name}>
        <header className="water with-scene">
          <button type="button" className="close" onClick={close} aria-label="Close"><Icon name="close" size={18} /></button>
          <Scene place={placeOf(dives, group)} lights={dives.some(hasLights)} animals={[...new Set([...dives].reverse().flatMap((dive) => dive.animals).concat(seen.map((one) => one.name)))]}><Stamp group={group} dives={dives} /></Scene>
          <p className="over">{dives.length ? spellSpan(dives[0].date, dives[dives.length - 1].date) : "No dives yet"}</p>
          <h1>{group.name}</h1>
          <p className="sub">{[group.school, group.area].filter((word) => word && word !== group.name).join(" · ")}</p>
          <Stairs dives={dives} numbers open={open} />
          <dl className="three"><div><dd>{dives.length}</dd><dt>{dives.length === 1 ? "dive" : "dives"}</dt></div><div><dd>{minutes ? spellTime(minutes) : "–"}</dd><dt>under water</dt></div><div><dd>{deepest ? `${deepest} m` : "–"}</dd><dt>deepest</dt></div></dl>
        </header>
        <div className="below">
          {course && <>
            {course.modules && <><h2>{Math.min(done.length, course.modules)} of {course.modules} modules</h2><ul className="modules">{parts.map(({ name, dive }, index) => <li key={name || index} data-done={dive ? true : undefined}><button type="button" onClick={() => (dive ? open(dive) : add())}><i><Icon name={dive ? "done" : "plus"} size={18} /></i><span><b>{name || "Your choice"}</b><small>{dive ? [dive.place, spellDate(dive.date), dive.depth && `${dive.depth} m`].filter(Boolean).join(" · ") : name ? "Always part of it" : "Not yet"}</small></span>{dive && "›"}</button></li>)}</ul><p className="tip">A module can count as the first dive of its specialty. Your school knows.</p></>}
            <h2>{course.id === "refresher" || course.id === "try" ? "Done" : "Certificate"}</h2>
            <div className="card-rows"><button type="button" onClick={edit}><Icon name="done" /><b>{course.id === "refresher" || course.id === "try" ? "Done on" : "Got it on"}</b><em>{group.passed ? spellDate(group.passed) : "fill in"}</em></button>{group.number && <button type="button" onClick={edit}><Icon name="pen" /><b>Number</b><em>{group.number}</em></button>}{limitOf(group) && course.id !== "refresher" && <button type="button" onClick={edit}><Icon name="dive" /><b>I can go to</b><em>{limitOf(group)} m</em></button>}</div>
          </>}
          <h2>The same for all dives</h2>
          <div className="card-rows">{same.map(([icon, name, value]) => <button type="button" key={name} onClick={edit}><Icon name={icon} /><b>{name}</b><em>{value || "fill in once"}</em></button>)}</div>
          <p className="tip">Something else on one dive? Change it there, and only that dive is different.</p>
          {dives.length > 0 && <><h2>The dives</h2><div className="card-rows">{dives.map((dive, index) => <GroupRow key={dive.id} dive={dive} group={group} index={index} number={log.numbers.get(dive.id)} open={open} />)}</div></>}
          {skills.length > 0 && <><h2>Learned here</h2><ul className="skills">{(all ? skills : skills.slice(0, 6)).map((name) => <li key={name}><Icon name="done" size={15} />{name}</li>)}{!all && skills.length > 6 && <li><button type="button" onClick={() => setAll(true)}>+ {skills.length - 6} more</button></li>}</ul></>}
          {seen.length > 0 && <><h2>Seen on one of these dives</h2><div className="often wrap">{seen.map(({ name }) => <button type="button" key={name} onClick={() => setCard(name)}><Animal name={name} /><b>{name}</b></button>)}</div></>}
          <button type="button" className="primary big" onClick={add}><Icon name="plus" size={20} />Add a dive to this group</button>
          <button type="button" className="plain wide" onClick={() => setAsking("saw")}>Add an animal, dive unknown</button>
          {loose.length > 0 && <button type="button" className="plain wide" onClick={() => { setPicked([]); setAsking("gather"); }}>Add dives you already logged</button>}
          <div className="actions"><button type="button" className="plain danger" onClick={() => setAsking("delete")}>Delete</button><button type="button" className="plain" onClick={edit}>Edit group</button></div>
        </div>
        {asking === "saw" && <SawForm log={log} group={group.id} close={() => setAsking("")} />}
        {card && <div onClick={(event) => event.stopPropagation()}><AnimalCard name={card} log={log} close={() => setCard("")} open={(dive) => { setCard(""); open(dive); }} /></div>}
        {asking === "delete" && <Popup title={`Delete ${group.name}?`} onClose={() => setAsking("")}><p>Only the group goes. Your dives stay, with everything they had from it.</p><div className="actions"><button type="button" className="plain danger" onClick={() => { close(); log.removeGroup(group); }}>Delete</button><button type="button" className="primary" onClick={() => setAsking("")}>Keep it</button></div></Popup>}
        {asking === "gather" && <Popup title="Which dives belong here?" onClose={() => setAsking("")}><div className="rows">{loose.map((dive) => <div className="row" key={dive.id}><b>{titleOf(dive)}<small>{spellDate(dive.date)}</small></b><Switch label={`${titleOf(dive)}, ${spellDate(dive.date)}`} checked={picked.includes(dive.id)} onChange={(on) => setPicked(on ? [...picked, dive.id] : picked.filter((id) => id !== dive.id))} /></div>)}</div><button type="button" className="primary" disabled={!picked.length} onClick={() => { log.gather(picked, group.id); setAsking(""); }}>{picked.length ? `Add ${picked.length} ${picked.length === 1 ? "dive" : "dives"}` : "Choose a dive"}</button></Popup>}
      </Dialog>
    </div>
  );
}

export function GroupRow({ dive, group, index, number, open }: { dive: Dive; group: Group; index: number; number?: number; open: (dive: Dive) => void }) {
  return <button type="button" className="in-group" onClick={() => open(dive)}><i>{number}</i><b>{nameInGroup(dive, group, index)}<small>{spellDate(dive.date)}</small></b><em>{dive.depth !== undefined && `${dive.depth} m`}<small>{dive.minutes !== undefined && `${dive.minutes} min`}</small></em></button>;
}
