// New animals, or new courses and modules, from an AI. You see everything first, and only what you tick is added.
import { useState } from "react";
import { animalPrompt, coursePrompt, guessPrompt, readAnimals, readCourses, readGuesses, readSites, sitePrompt, type FoundAnimal, type Guess } from "../aiMore";
import type { SiteAbout } from "../cards";
import { states } from "../facts";
import { svgUrl } from "../svg";
import { agenciesNow, names, type Extra } from "../training";
import type { Log } from "../useLog";
import { isKnown } from "../wildlife";
import { AiSteps } from "./AiSteps";
import { Animal } from "./Bits";
import { Popup } from "./Popup";

const Tick = ({ on, name, turn }: { on: boolean; name: string; turn: () => void }) => <input type="checkbox" aria-label={`Add ${name}`} checked={on} onChange={turn} />;

export function AiAnimals({ log, close }: { log: Log; close: () => void }) {
  // The ones you typed yourself and that have no card yet come first.
  const [wanted, setWanted] = useState(() => log.animals.map((one) => one.name).filter((name) => !isKnown(name) && !log.kinds.some((kind) => kind.ai && kind.id === name.toLowerCase())).slice(0, 8).join(", "));
  const [found, setFound] = useState<ReturnType<typeof readAnimals>>();
  const [off, setOff] = useState<string[]>([]);
  const [shown, setShown] = useState("");
  const list = wanted.split(",").map((name) => name.trim().slice(0, 60)).filter(Boolean).slice(0, 20), chosen = found?.animals.filter((one) => !off.includes(one.kind.id)) || [];
  const lines = ({ kind: { ai } }: FoundAnimal) => ([["In Dutch", ai.dutch], ["Where", ai.where], ["Size", ai.size], ["Depth", ai.depth], ["Eats", ai.eats], ["Red List", ai.state && states[ai.state as keyof typeof states]], ["Family", ai.family], ["Where to look", ai.spot], ["Mixed up with", ai.like], ["Good to know", ai.fact]] as const).filter(([, value]) => value);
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

// Which animal was this? `where` and `depth` come from the dive you are logging.
export function AiGuess({ where = "", depth = "", choose, close }: { where?: string; depth?: string; choose: (name: string) => void; close: () => void }) {
  const [told, setTold] = useState("");
  const [place, setPlace] = useState(where);
  const [deep, setDeep] = useState(depth);
  const [found, setFound] = useState<Guess[]>();
  return (
    <Popup title={found ? "Was it one of these?" : "Which animal was this?"} className="ai-card ai-more" onClose={close}>
      {found ? <>
        <ul className="found guesses">{found.map((one) => <li key={one.name}><button type="button" onClick={() => choose(one.name)}><Animal name={one.name} /><span><b>{one.name}</b>{one.latin && <small><em>{one.latin}</em></small>}<small>{one.why}</small>{one.check && <small><strong>Look for</strong> {one.check}</small>}</span></button></li>)}</ul>
        <p>Tap the one you saw. Not sure? Then leave it out, or type what you do know, like “moray”.</p>
        <button type="button" className="plain" onClick={() => setFound(undefined)}>None of these</button>
      </> : <>
        <label className="ask">What did it look like?<textarea value={told} maxLength={600} placeholder="Long like an eel, yellow with black spots, in a hole in the reef" onChange={(event) => setTold(event.target.value)} /></label>
        <div className="two"><label className="ask">Where<input value={place} maxLength={80} placeholder="Bali" onChange={(event) => setPlace(event.target.value)} /></label><label className="ask">How deep, m<input inputMode="decimal" value={deep} maxLength={6} onChange={(event) => setDeep(event.target.value)} /></label></div>
        <AiSteps prompt={guessPrompt(told, place, deep)} give="Give them to an AI, with your photo if you have one" read={(answer) => setFound(readGuesses(answer))} />
      </>}
    </Popup>
  );
}

export const siteLines = (about: SiteAbout) => ([["Kind", about.kind], ["Depth", about.depth], ["Level", about.level], ["Current", about.current], ["Best season", about.season], ["What lives there", about.animals], ["Tip", about.tip]] as const).filter(([, value]) => value);
// Dive sites: one, from its own page, or all the ones without any text yet.
export function AiSites({ log, only, close }: { log: Log; only?: string; close: () => void }) {
  const areas = new Map(log.dives.filter((dive) => dive.place).map((dive) => [dive.place, dive.area]));
  const about = (name: string) => log.profile.cards?.find((card) => card.kind === "place" && card.name.toLowerCase() === name.toLowerCase())?.about;
  const wanted = only ? [only] : [...areas.keys()].filter((name) => !about(name)).slice(0, 10);
  const [found, setFound] = useState<ReturnType<typeof readSites>>();
  const [off, setOff] = useState<string[]>([]);
  const chosen = found?.sites.filter((one) => !off.includes(one.name)) || [];
  const add = () => { if (log.saveSites(chosen)) close(); };
  return (
    <Popup title={found ? (found.sites.length ? "Check them first" : "Nothing new") : only || "Your dive sites with AI"} className="ai-card ai-more" onClose={close}>
      {found ? <>
        {found.sites.length > 0 && <p>An AI can be wrong, also about depth and current. The dive school there knows best.</p>}
        <ul className="found">{found.sites.map((one) => <li key={one.name}><label><Tick on={!off.includes(one.name)} name={one.name} turn={() => setOff(off.includes(one.name) ? off.filter((name) => name !== one.name) : [...off, one.name])} /><b>{one.name}</b></label><dl>{siteLines(one.about).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></li>)}</ul>
        {found.other.length > 0 && <p>Not one of yours: {found.other.join(", ")}.</p>}
        <div className="actions"><button type="button" className="plain" onClick={() => setFound(undefined)}>Back</button>{found.sites.length ? <button type="button" className="primary" disabled={!chosen.length} onClick={add}>Add {chosen.length}</button> : <button type="button" className="primary" onClick={close}>Close</button>}</div>
      </> : wanted.length ? <>
        {!only && <p>{wanted.join(", ")}</p>}
        <AiSteps prompt={sitePrompt(wanted.map((name) => [name, areas.get(name)].filter(Boolean).join(", ")))} give="Give them to an AI" read={(answer) => setFound(readSites(answer, wanted))} />
      </> : <><p>All your dive sites have their text. Fill in a new one when you log a dive.</p><button type="button" className="primary" onClick={close}>Close</button></>}
    </Popup>
  );
}
