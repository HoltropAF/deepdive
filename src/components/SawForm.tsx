// "I saw this one": on a dive you know, somewhere on a trip, or on a dive you no longer remember.
import { useState } from "react";
import { spellDate, titleOf } from "../dives";
import type { Sighting } from "../sightings";
import type { Log } from "../useLog";
import { everyAnimal } from "../wildlife";
import { AiGuess } from "./AiMore";
import { Animal } from "./Bits";
import { Pick, withTyped } from "./Fields";
import { Popup } from "./Popup";

// With a `name` it is about that animal, with a `group` about that trip. `from` is one you want to link after all.
export function SawForm({ log, name, group, from, close }: { log: Log; name?: string; group?: string; from?: Sighting; close: () => void }) {
  const [animals, setAnimals] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const [trip, setTrip] = useState(from?.group || group || "");
  const [exact, setExact] = useState(false);
  const [guessing, setGuessing] = useState(false);
  const all = [...new Set([...log.animals.map((one) => one.name), ...everyAnimal()])];
  const chosen = name ? [name] : withTyped(animals, typed, all);
  const has = (list: string[]) => name !== undefined && list.some((one) => one.toLowerCase() === name.toLowerCase());
  const dives = log.dives.filter((dive) => !dive.example && !has(dive.animals));
  const save = (dive?: string) => { if (chosen.length && log.saw(chosen, { group: trip, dive }, from)) close(); };
  const chip = (label: string, on: boolean, choose: () => void) => <button type="button" key={label} className={`chip ${on ? "on" : ""}`} aria-pressed={on} onClick={choose}>{label}</button>;
  return (
    <Popup title={name ? `Where did you see it?` : "Who did you see?"} onClose={close} className="animal-form">
      <div className="form">
        {!name && <Pick label="The animals" hint="Search, or type any animal" chosen={animals} all={all} typed={typed} setTyped={setTyped} onChange={setAnimals} mark={(one) => <Animal name={one} />} />}
        {!name && <button type="button" className="unsure" onClick={() => setGuessing(true)}>Not sure which one it was?</button>}
        {!group && <fieldset><legend>On which dive?</legend><div className="chips">
          {chip("I don’t remember", !exact && !trip, () => { setExact(false); setTrip(""); })}
          {log.groups.filter((one) => !one.example).map((one) => chip(one.name, !exact && trip === one.id, () => { setExact(false); setTrip(one.id); }))}
          {dives.length > 0 && chip("I know the dive", exact, () => setExact(true))}
        </div></fieldset>}
        {exact ? <div className="rows">{dives.map((dive) => <button type="button" className="row" key={dive.id} disabled={!chosen.length} onClick={() => save(dive.id)}><b>{titleOf(dive)}</b><em>{spellDate(dive.date)} ›</em></button>)}</div>
        : <p className="tip">It counts as met. You can link it to a dive later, on its card.</p>}
        <div className="actions">{from ? <button type="button" className="plain danger" onClick={() => { log.unsee(from); close(); }}>Remove</button> : <button type="button" className="plain" onClick={close}>Cancel</button>}{!exact && <button type="button" className="primary" disabled={!chosen.length} onClick={() => save()}>Save</button>}</div>
      </div>
      {guessing && <AiGuess where={log.groups.find((one) => one.id === trip)?.area} close={() => setGuessing(false)} choose={(one) => { setGuessing(false); setAnimals([...animals.filter((other) => other !== one), one]); }} />}
    </Popup>
  );
}
