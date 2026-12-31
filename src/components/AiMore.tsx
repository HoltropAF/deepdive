// New animals, or new courses and modules, from an AI. You see everything first, and only what you tick is added.
import { useState } from "react";
import { animalPrompt, coursePrompt, readAnimals, readCourses, type FoundAnimal } from "../aiMore";
import { states } from "../facts";
import { svgUrl } from "../svg";
import { agenciesNow, names, type Extra } from "../training";
import type { Log } from "../useLog";
import { isKnown } from "../wildlife";
import { AiSteps } from "./AiSteps";
import { Popup } from "./Popup";

const Tick = ({ on, name, turn }: { on: boolean; name: string; turn: () => void }) => <input type="checkbox" aria-label={`Add ${name}`} checked={on} onChange={turn} />;

export function AiAnimals({ log, close }: { log: Log; close: () => void }) {
  // The ones you typed yourself and that have no card yet come first.
  const [wanted, setWanted] = useState(() => log.animals.map((one) => one.name).filter((name) => !isKnown(name) && !log.kinds.some((kind) => kind.ai && kind.id === name.toLowerCase())).slice(0, 8).join(", "));
  const [found, setFound] = useState<ReturnType<typeof readAnimals>>();
  const [off, setOff] = useState<string[]>([]);
  const [shown, setShown] = useState("");
  const list = wanted.split(",").map((name) => name.trim().slice(0, 60)).filter(Boolean).slice(0, 20), chosen = found?.animals.filter((one) => !off.includes(one.kind.id)) || [];
  const lines = ({ kind: { ai } }: FoundAnimal) => ([["Where", ai.where], ["Size", ai.size], ["Depth", ai.depth], ["Eats", ai.eats], ["Red List", ai.state && states[ai.state as keyof typeof states]], ["Family", ai.family], ["Where to look", ai.spot], ["Mixed up with", ai.like], ["Good to know", ai.fact]] as const).filter(([, value]) => value);
  return (
    <Popup title={found ? (found.animals.length ? "Check them first" : "Nothing new") : "New animals with AI"} className="ai-card ai-more" onClose={close}>
      {found ? <>
        {found.animals.length > 0 && <p>An AI can be wrong. Look at each, and leave out what is not right.</p>}
        <ul className="found">{found.animals.map((one) => { const { name, kind } = one; return (
          <li key={kind.id}>
            <div><Tick on={!off.includes(kind.id)} name={name} turn={() => setOff(off.includes(kind.id) ? off.filter((id) => id !== kind.id) : [...off, kind.id])} />{kind.ai.svg ? <img src={svgUrl(kind.ai.svg)} alt="" /> : <i>{name[0]}</i>}<button type="button" aria-expanded={shown === kind.id} onClick={() => setShown(shown === kind.id ? "" : kind.id)}><b>{name}</b><small>{kind.ai.latin ? <em>{kind.ai.latin}</em> : "No Latin name"}</small></button></div>
            {shown === kind.id && <dl>{lines(one).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}{!kind.ai.svg && <div><dt>Drawing</dt><dd>None, or one the app can’t use</dd></div>}</dl>}
          </li>
        ); })}</ul>
        {found.there.length > 0 && <p>Already in the app: {found.there.join(", ")}.</p>}
        <div className="actions"><button type="button" className="plain" onClick={() => setFound(undefined)}>Back</button>{found.animals.length ? <button type="button" className="primary" disabled={!chosen.length} onClick={() => { if (log.addKinds(chosen.map((one) => one.kind))) close(); }}>Add {chosen.length}</button> : <button type="button" className="primary" onClick={close}>Close</button>}</div>
      </> : <>
        <label className="ask">Which animals?<input value={wanted} maxLength={400} placeholder="Titan triggerfish, sea snake" onChange={(event) => setWanted(event.target.value)} /></label>
        <AiSteps prompt={animalPrompt(list)} give="Give them to an AI" read={(answer) => setFound(readAnimals(answer))} />
      </>}
    </Popup>
  );
}

export function AiCourses({ log, close }: { log: Log; close: () => void }) {
  const [found, setFound] = useState<ReturnType<typeof readCourses>>();
  const [off, setOff] = useState<string[]>([]);
  const idOf = (one: Extra) => `${one.agency || ""} ${one.name}`, chosen = found?.extras.filter((one) => !off.includes(idOf(one))) || [];
  const add = () => {
    const had = (log.profile.extras || []).filter((one) => !chosen.some((other) => idOf(other).toLowerCase() === idOf(one).toLowerCase()));
    log.setProfile({ ...log.profile, extras: [...had, ...chosen] });
    log.say(`${chosen.length} added to your courses and modules`);
    close();
  };
  return (
    <Popup title={found ? (found.extras.length ? "Check them first" : "Nothing new") : "New courses with AI"} className="ai-card ai-more" onClose={close}>
      {found ? <>
        {found.extras.length > 0 && <p>An AI can be wrong. Your school knows for sure.</p>}
        <ul className="found">{found.extras.map((one) => { const id = idOf(one); return <li key={id}><label><Tick on={!off.includes(id)} name={one.name} turn={() => setOff(off.includes(id) ? off.filter((other) => other !== id) : [...off, id])} /><span><b>{one.name}</b><small>{[one.agency && names[one.agency], one.course ? "course" : "module", one.about].filter(Boolean).join(" · ")}</small></span></label></li>; })}</ul>
        {found.there.length > 0 && <p>You already have {found.there.join(", ")}.</p>}
        <div className="actions"><button type="button" className="plain" onClick={() => setFound(undefined)}>Back</button>{found.extras.length ? <button type="button" className="primary" disabled={!chosen.length} onClick={add}>Add {chosen.length}</button> : <button type="button" className="primary" onClick={close}>Close</button>}</div>
      </> : <AiSteps prompt={coursePrompt(agenciesNow().map((one) => names[one]).join(" and "))} give="Give them to an AI" read={(answer) => setFound(readCourses(answer))} />}
    </Popup>
  );
}
