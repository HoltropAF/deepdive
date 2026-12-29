// For an animal you typed yourself: its name, its group and where it lives.
import { useState, type FormEvent } from "react";
import { familyNames, guessFamily } from "../families";
import { kindOf, ownGroups } from "../kinds";
import { guessZone, type Zone } from "../scenes/Reef";
import { knownAnimals } from "../wildlife";
import type { Log } from "../useLog";
import { Animal } from "./Bits";
import { Segmented } from "./Choice";
import { fits, Pick } from "./Fields";
import { Popup } from "./Popup";

const zones = [{ value: "open", label: "Open water" }, { value: "reef", label: "Reef" }, { value: "sand", label: "Sand" }] satisfies Array<{ value: Zone; label: string }>;

export function AnimalForm({ log, name, close, saved }: { log: Log; name: string; close: () => void; saved: () => void }) {
  const [to, setTo] = useState(name);
  // Until you choose, both follow the name.
  const [group, setGroup] = useState(kindOf(name)?.group);
  const [zone, setZone] = useState(kindOf(name)?.zone);
  const [typed, setTyped] = useState("");
  const wanted = to.trim();
  const others = [...new Set([...log.animals.map((one) => one.name), ...knownAnimals])].filter((one) => one.toLowerCase() !== name.toLowerCase());
  const twin = others.find((one) => one.toLowerCase() === wanted.toLowerCase());
  const offered = wanted.length > 1 && wanted !== name && !twin ? others.filter((one) => fits(one, wanted)).slice(0, 4) : [];
  const groups = [...new Set([...ownGroups(), ...familyNames])];
  const groupNow = group ?? guessFamily(wanted) ?? "";
  const submit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const chosen = typed.trim() ? groups.find((one) => one.toLowerCase() === typed.trim().toLowerCase()) || typed.trim() : group;
    if (wanted && log.saveAnimal(name, twin || wanted, { group: chosen, zone }, Boolean(twin))) saved();
  };
  return (
    <Popup title={`Edit ${name}`} onClose={close} className="animal-form">
      <form className="form" onSubmit={submit}>
        <label>Name<input value={to} onChange={(event) => setTo(event.target.value)} maxLength={60} required /></label>
        {offered.length > 0 && <div className="chips" aria-label="The same as">{offered.map((one) => <button type="button" className="chip" key={one} onClick={() => setTo(one)}><Animal name={one} />{one}</button>)}</div>}
        {twin ? <p className="tip">All your dives with {name} will say {twin}. Next time you type {name}, you get {twin}.</p> : <>
          <Pick label="Which group?" hint="Search, or type a new group" chosen={groupNow ? [groupNow] : []} all={groups} typed={typed} setTyped={setTyped} onChange={(list) => setGroup(list.at(-1) || "")} />
          <fieldset><legend>Where does it live?</legend><Segmented label="Where does it live?" value={zone ?? guessZone(wanted)} options={zones} onChange={setZone} /></fieldset>
          <p className="tip">Animals of one group share a spot when they live in the same part.</p>
        </>}
        <div className="actions"><button type="button" className="plain" onClick={close}>Cancel</button><button type="submit" className="primary">{twin ? "Make them one" : "Save"}</button></div>
      </form>
    </Popup>
  );
}
