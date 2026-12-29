// Logging a dive is a dive itself: from the surface down to the reef, and back up past the safety stop.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Animal } from "../components/Bits";
import { Switch } from "../components/Choice";
import { Dialog } from "../components/Dialog";
import { Face } from "../components/Face";
import { GearFields, Pick, Stepper, Tiles, withTyped } from "../components/Fields";
import { Descent, useDescent } from "../components/Descent";
import { Icon } from "../components/Icon";
import { PhotoPick } from "../components/Photos";
import { Popup } from "../components/Popup";
import { choices, cleanDive, fill, shared, strip, titleOf, today, toNumber, type Choice, type Dive } from "../dives";
import { keepPhotos, usePhotos, type Photo } from "../photos";
import type { Field } from "../settings";
import { knownAnimals } from "../wildlife";
import type { Log } from "../useLog";
import { GroupForm, newId } from "./GroupForm";
import { feelings, gearOf, knownSkills, type Drawn } from "./words";

type NumberField = "depth" | "minutes" | "temp" | "vis" | "airIn" | "airOut";
const units: Record<NumberField, [string, string]> = { depth: ["Deepest", "m"], minutes: ["Under water", "min"], temp: ["Water", "°C"], vis: ["You could see", "m"], airIn: ["Tank at the start", "bar"], airOut: ["Tank at the end", "bar"] };
const words = ["time", "place", "group", "note", ...shared, ...(Object.keys(choices) as Choice[]), ...(Object.keys(units) as NumberField[])] as const;
type Key = (typeof words)[number] | "date";
const once = (list: string[]) => [...new Set(list.filter(Boolean))];

export function DiveForm({ log, dive, group: into, close, saved }: { log: Log; dive?: Dive; group?: string; close: () => void; saved: (id: string) => void }) {
  const groupOf = (id: string) => log.groups.find((one) => one.id === id);
  const [start] = useState(() => {
    const text = { ...Object.fromEntries(words.map((key) => [key, dive?.[key] === undefined ? "" : String(dive[key])])), date: dive?.date || today() } as Record<Key, string>;
    return dive || !into ? text : fill({ ...text, group: into }, groupOf(into));
  });
  const [text, setText] = useState(start);
  const [animals, setAnimals] = useState<string[]>(dive?.animals || []);
  const [skills, setSkills] = useState<string[]>(dive?.skills || []);
  const [stop, setStop] = useState(dive?.stop || false);
  const [night, setNight] = useState(dive?.night || false);
  // Undefined as long as you leave the photos alone.
  const stored = usePhotos(dive?.photos);
  const [picked, setPicked] = useState<Photo[]>();
  const photos = picked || stored;
  const saving = useRef(false);
  const scroll = useDescent();
  const [typed, setTyped] = useState("");
  const [typedSkill, setTypedSkill] = useState("");
  const [problem, setProblem] = useState("");
  const [asking, setAsking] = useState<"" | "leave" | "group">("");
  const [fresh, setFresh] = useState("");
  const last = log.dives.find((one) => !one.example) || log.dives[0];
  const group = groupOf(text.group);

  const put = (key: Key, value: string) => { setText((now) => ({ ...now, [key]: value })); setProblem(""); };
  // From one group to another: what came from the old one leaves with it.
  const join = (id: string) => setText((now) => fill({ ...strip(now, groupOf(now.group)), group: id }, groupOf(id)));
  // A group you just made is only known once the log has it.
  useEffect(() => { if (fresh) { join(fresh); setFresh(""); } });
  const changed = JSON.stringify([text, animals, skills, stop, night]) !== JSON.stringify([start, dive?.animals || [], dive?.skills || [], dive?.stop || false, dive?.night || false]) || Boolean(picked || typed.trim() || typedSkill.trim());
  const leave = () => (changed ? setAsking("leave") : close());
  // A field you turned off still shows when this dive has something in it.
  const has = (field: Field) => log.shown.includes(field) || (field === "air" ? dive?.airIn !== undefined || dive?.airOut !== undefined : field === "gear" ? Boolean(dive && gearOf(dive)) : field === "animals" ? Boolean(dive?.animals.length) : Boolean(dive?.[field]));
  const allAnimals = once([...log.animals.map((one) => one.name), ...knownAnimals.filter((name) => !log.animals.some((one) => one.name.toLowerCase() === name.toLowerCase()))]);
  const allSkills = once([...knownSkills, ...log.dives.flatMap((one) => one.skills)]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving.current) return;
    const wrong = (Object.keys(units) as NumberField[]).find((field) => text[field].trim() && toNumber(text[field], field) === undefined);
    if (wrong) return setProblem(`${units[wrong][0]}: "${text[wrong]}" is not a number I can use.`);
    const next = cleanDive({ ...text, animals: withTyped(animals, typed, allAnimals), skills: withTyped(skills, typedSkill, allSkills), stop, night, photos: picked ? picked.map((one) => one.name) : dive?.photos, id: dive?.id || newId(), made: dive?.made || Date.now() });
    if (!next) return setProblem("Pick the date of the dive first.");
    saving.current = true;
    try { if (picked) await keepPhotos(picked); } catch { saving.current = false; return setProblem("The photos did not fit on this device. Take one away, or make room."); }
    if (log.save(next)) saved(next.id);
    saving.current = false;
  };

  const tiles = (field: Drawn) => has(field) && <Tiles field={field} value={text[field]} onChange={(value) => put(field, value)} />;
  const number = (field: NumberField) => <label key={field}>{units[field][0]}<span className="unit"><input inputMode="decimal" value={text[field]} onChange={(event) => put(field, event.target.value)} /><i>{units[field][1]}</i></span></label>;
  const list = (id: string, key: "place" | "area" | "buddy" | "school") => <datalist id={id}>{once(log.dives.map((one) => one[key])).map((name) => <option value={name} key={name} />)}</datalist>;
  const depth = toNumber(text.depth, "depth");
  const learning = group?.kind === "course" || Boolean(dive?.skills.length);
  const alert = problem && <p className="problem" role="alert">{problem}</p>;
  return (
    <div className="backdrop">
      <Dialog as="form" className={`sheet form dive-down ${night ? "night" : ""}`} onClose={leave} onScroll={scroll} onSubmit={(event) => void submit(event)} aria-label={dive ? "Edit dive" : "Log a dive"}>
        <Descent />
        <div className="form-bar">{dive && <button type="submit" className="primary">Save</button>}<button type="button" className="close" onClick={leave} aria-label="Close"><Icon name="close" size={18} /></button></div>
        <section className="surface">
          <h1>{dive ? "Edit dive" : "Dive in"}</h1>
          <p className="sub">Fill in what you like. You can leave out the rest.</p>
          <h2><em>0 m</em>At the surface</h2>
          <fieldset><legend>Part of</legend><div className="chips">
            {log.groups.filter((one) => one.id === text.group || !one.example || log.examples).sort((a, b) => Number(b.id === text.group) - Number(a.id === text.group) || b.changed - a.changed).slice(0, 4).map((one) => <button type="button" key={one.id} className={`chip ${one.id === text.group ? "on" : ""}`} aria-pressed={one.id === text.group} onClick={() => join(one.id === text.group ? "" : one.id)}><Icon name={one.kind} size={17} />{one.name}</button>)}
            <button type="button" className="chip" onClick={() => setAsking("group")}><Icon name="plus" size={16} />New group</button>
          </div></fieldset>
          {!dive && !group && last && <button type="button" className="chip same" onClick={() => setText((now) => ({ ...now, ...Object.fromEntries(["place", ...shared].map((key) => [key, last[key as "place"]])) }))}>Same place and buddy as {titleOf(last)}</button>}
          <label>Dive site<input value={text.place} onChange={(event) => put("place", event.target.value)} list="places" placeholder="Where did you go down?" /></label>{list("places", "place")}
          {!group && <div className="pair"><label>School<input value={text.school} onChange={(event) => put("school", event.target.value)} list="schools" /></label><label>Country or area<input value={text.area} onChange={(event) => put("area", event.target.value)} list="areas" /></label></div>}{list("schools", "school")}{list("areas", "area")}
          <label>Date<input type="date" value={text.date} max={today()} onChange={(event) => put("date", event.target.value)} required /></label>{has("time") && <label>Start time<input type="time" value={text.time} onChange={(event) => put("time", event.target.value)} /></label>}
          {tiles("entry")}{has("night") && <div className="setting"><b>Night dive</b><Switch label="Night dive" checked={night} onChange={setNight} /></div>}{tiles("weather")}{tiles("waves")}{tiles("swell")}
        </section>
        {(["depth", "minutes", "current", "temp"] as const).some(has) && <section className="going-down">
          <h2><em aria-hidden="true">↓</em>Going down</h2>
          <div className="pair">{has("depth") && <Stepper label={units.depth[0]} unit="m" value={text.depth} first={log.dives.find((one) => one.depth)?.depth || 10} onChange={(value) => put("depth", value)} />}{has("minutes") && <Stepper label={units.minutes[0]} unit="min" value={text.minutes} first={log.dives.find((one) => one.minutes)?.minutes || 40} onChange={(value) => put("minutes", value)} />}</div>
          {tiles("current")}{has("temp") && <div className="pair">{number("temp")}</div>}
        </section>}
        {((["animals", "sight", "vis"] as const).some(has) || learning) && <section className="reef">
          <h2><em>{depth ? `${depth} m` : "↓"}</em>On the reef</h2>
          {has("animals") && <Pick label="Who did you meet?" hint="Search, or type any animal" chosen={animals} all={allAnimals} typed={typed} setTyped={setTyped} onChange={setAnimals} mark={(name) => <Animal name={name} />} />}
          {tiles("sight")}{has("vis") && <div className="pair">{number("vis")}</div>}
          {learning && <Pick label="What did you learn?" hint="Search, or type a skill" chosen={skills} all={allSkills} typed={typedSkill} setTyped={setTypedSkill} onChange={setSkills} />}
        </section>}
        <section className="coming-up">
          <h2><em>5 m</em>Safety stop</h2>
          {has("stop") && <div className="setting"><b>I made a safety stop</b><Switch label="I made a safety stop" checked={stop} onChange={setStop} /></div>}
          {has("feel") && <fieldset><legend>Three minutes to think back. How was it?</legend><div className="faces">{choices.feel.map((feel) => <button type="button" key={feel} aria-pressed={text.feel === feel} onClick={() => put("feel", text.feel === feel ? "" : feel)}><Face feel={feel} size={50} quiet />{feelings[feel]}</button>)}</div></fieldset>}
          {has("note") && <label>Your story<textarea value={text.note} onChange={(event) => put("note", event.target.value)} placeholder="What do you want to remember?" /></label>}
          <PhotoPick photos={photos} onChange={setPicked} />
        </section>
        <section className="back-up">
          <h2><em>0 m</em>Back up</h2>
          {has("buddy") && <label>Buddy<input value={text.buddy} onChange={(event) => put("buddy", event.target.value)} list="buddies" /></label>}{list("buddies", "buddy")}
          {group?.kind !== "course" && tiles("led")}
          {has("gear") && <details className="gear"><summary><Icon name="tank" /><b>Gear</b><em>{gearOf(text) || "suit, tank, weights"}</em></summary><GearFields value={text} put={put} /></details>}
          {has("air") && <div className="pair">{number("airIn")}{number("airOut")}</div>}
          <p className="tip">{group ? `The school, gear and buddy come from ${group.name}. What you change here is only for this dive.` : "You choose what this form asks in Settings, under Logs."}</p>
          {alert}
          <button type="submit" className="primary big">{dive ? "Save" : "Log this dive"}</button>
        </section>
      </Dialog>
      {asking === "leave" && <Popup title="Leave without saving?" onClose={() => setAsking("")}><p>What you filled in will be gone.</p><div className="actions"><button type="button" className="plain danger" onClick={close}>Leave</button><button type="button" className="primary" onClick={() => setAsking("")}>Keep writing</button></div></Popup>}
      {asking === "group" && <GroupForm log={log} from={text} close={() => setAsking("")} saved={(id) => { setAsking(""); setFresh(id); }} />}
    </div>
  );
}
