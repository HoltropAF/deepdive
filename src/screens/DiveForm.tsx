// Logging a dive is a dive itself: every depth is a screen of its own, from the dive shop and the surface down to the reef, and back up past the safety stop.
// What you fill in changes the weather, the waves and the water around it.
import { pref } from "../prefs";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AiGuess } from "../components/AiMore";
import { Animal } from "../components/Bits";
import { Switch } from "../components/Choice";
import { Dialog } from "../components/Dialog";
import { Face } from "../components/Face";
import { Air, Gear, Seabed, Shoal, Shop, View } from "../components/Deep";
import { Pick, withTyped } from "../components/Fields";
import { Descent, stops, useDescent } from "../components/Descent";
import { Icon, type IconName } from "../components/Icon";
import { PhotoPick } from "../components/Photos";
import { Popup } from "../components/Popup";
import { Hint, Line, Names, NumberLine, Options, People, Typed, Modules } from "../components/Lines";
import { placeOf, tripOn } from "../trip";
import { MOST_STOPS, type Halt } from "../ascent";
import { agencyOf, courseOf, modulesOf, isRefresher, trainedOn } from "../training";
import { cleanGroup, choices, cleanDive, fill, shared, spellDate, strip, titleOf, today, toNumber, type Choice, type Dive } from "../dives";
import { kinOf, knownNames, meant, plain, world, type Named } from "../names";
import { isEmpty, kitOf, waterOf, waters } from "../kits";
import { keepPhotos, usePhotos, type Photo } from "../photos";
import { moves, type Field } from "../settings";
import { everyAnimal } from "../wildlife";
import type { Log } from "../useLog";
import { GroupForm, newId } from "./GroupForm";
import { feelings, gearOf, knownSkills, lookOf, optionsOf, suits, type Drawn } from "./words";

type NumberField = "depth" | "minutes" | "temp" | "vis" | "airIn" | "airOut";
const units: Record<NumberField, [string, string]> = { depth: ["Deepest", "m"], minutes: ["Under water", "min"], temp: ["Water temperature", "°C"], vis: ["You could see", "m"], airIn: ["Air at the start", "bar"], airOut: ["Air at the end", "bar"] };
const words = ["time", "place", "group", "note", ...shared, ...(Object.keys(choices) as Choice[]), ...(Object.keys(units) as NumberField[])] as const;
type Key = (typeof words)[number] | "date";
const once = (list: string[]) => [...new Set(list.filter(Boolean))];

export function DiveForm({ log, dive, group: into, close, saved, remove, plan }: { log: Log; plan: (start: { date: string; area: string }) => void; dive?: Dive; group?: string; close: () => void; saved: (id: string) => void; remove?: () => void }) {
  const groupOf = (id: string) => log.groups.find((one) => one.id === id);
  const [start] = useState(() => {
    const text = { ...Object.fromEntries(words.map((key) => [key, dive?.[key] === undefined ? "" : String(dive[key])])), date: dive?.date || today() } as Record<Key, string>;
    // In the middle of a trip, a new dive already knows where you are.
    const trip = dive || into ? undefined : tripOn(log.profile.trips, today()), group = into || trip?.group || "";
    return dive || !groupOf(group) ? { ...text, area: text.area || trip?.area || "" } : fill({ ...text, group }, groupOf(group));
  });
  const [text, setText] = useState(start);
  const [animals, setAnimals] = useState<string[]>(dive?.animals || []);
  const [module, setModule] = useState(dive?.module || "");
  const [skills, setSkills] = useState<string[]>(dive?.skills || []);
  const [stopBefore] = useState(() => (dive ? Boolean(dive.stop) : pref("stop")));
  const [stop, setStop] = useState(stopBefore);
  // One empty line to start with: nobody has to fill it in.
  const [halts, setHalts] = useState(() => (dive?.stops?.length ? dive.stops : [{} as Halt]).map((one) => ({ depth: String(one.depth ?? ""), minutes: String(one.minutes ?? "") })));
  const [haltsBefore] = useState(() => JSON.stringify(halts));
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
  const [open, setOpen] = useState("");
  // Names you said are right as they are, and trips this dive does not belong to.
  const [sure, setSure] = useState<string[]>([]);
  // The dives that become a trip together with this one.
  const [mates, setMates] = useState<string[]>([]);
  const last = log.dives.find((one) => !one.example) || log.dives[0];
  const group = groupOf(text.group);

  const put = (key: Key, value: string) => { setText((now) => ({ ...now, [key]: value })); setProblem(""); };
  // From one group to another: what came from the old one leaves with it.
  const join = (id: string) => setText((now) => fill({ ...strip(now, groupOf(now.group)), group: id }, groupOf(id)));
  // A group you just made is only known once the log has it.
  useEffect(() => { if (fresh) { join(fresh); setFresh(""); } });
  const changed = JSON.stringify([text, animals, skills, stop, night, module]) !== JSON.stringify([start, dive?.animals || [], dive?.skills || [], stopBefore, dive?.night || false, dive?.module || ""]) || JSON.stringify(halts) !== haltsBefore || Boolean(picked || typed.trim() || typedSkill.trim());
  const leave = () => (changed ? setAsking("leave") : close());
  // A field you turned off still shows when this dive has something in it.
  const has = (field: Field) => log.shown.includes(field) || (field === "air" ? dive?.airIn !== undefined || dive?.airOut !== undefined : field === "gear" ? Boolean(dive && gearOf(dive)) : field === "animals" ? Boolean(dive?.animals.length) : Boolean(dive?.[field]));
  const [guessing, setGuessing] = useState(false);
  const allAnimals = once([...log.animals.map((one) => one.name), ...everyAnimal().filter((name) => !log.animals.some((one) => one.name.toLowerCase() === name.toLowerCase()))]);
  const allSkills = once([...knownSkills, ...log.dives.flatMap((one) => one.skills)]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving.current) return;
    if (later) return setProblem("That day is still to come. Plan a trip for it, or pick another day.");
    const wrong = (Object.keys(units) as NumberField[]).find((field) => text[field].trim() && toNumber(text[field], field) === undefined);
    if (wrong) return setProblem(`${units[wrong][0]}: "${text[wrong]}" is not a number I can use.`);
    const next = cleanDive({ ...text, animals: withTyped(animals, typed, allAnimals), skills: withTyped(skills, typedSkill, allSkills), module, stop, stops: stop ? halts : [], night, photos: picked ? picked.map((one) => one.name) : dive?.photos, id: dive?.id || newId(), made: dive?.made || Date.now() });
    if (!next) return setProblem("Pick the date of the dive first.");
    saving.current = true;
    try { if (picked) await keepPhotos(picked); } catch { saving.current = false; return setProblem("The photos did not fit on this device. Take one away, or make room."); }
    if (log.save(next)) saved(next.id);
    saving.current = false;
  };

  // Nothing filled in yet, and a kit for this water? Then it goes in with one tap.
  const usual = (() => {
    if (!has("gear") || text.suit || text.tank || text.weight || text.gear) return undefined;
    const kits = waters.map(([water, name]) => ({ name: water === "any" ? "What you usually have" : `What you usually have in ${name.toLowerCase()}`, water, kit: kitOf(water, log.dives.filter((one) => one.id !== dive?.id), log.profile.kits).fill })).filter(({ kit }) => !isEmpty(kit));
    // Without a temperature it is the water of your last dive.
    const here = waterOf({ temp: toNumber(text.temp, "temp") });
    return kits.find(({ water }) => water === here) || (here === "any" && kits.find(({ water }) => last && water === waterOf(last))) || undefined;
  })();

  const shut = () => setOpen("");
  const line = (id: string, icon: IconName, name: string, value: string, menu: ReactNode) => <Line id={id} icon={icon} name={name} value={value} open={open} setOpen={setOpen}>{menu}</Line>;
  const known = (key: Named) => knownNames(log.dives.filter((one) => one.id !== dive?.id), log.groups, key);
  const agree = (id: string) => setSure((now) => [...now, id]);
  // A likely typo is asked about, once you are done typing. The app does not change it by itself.
  const doubt = (key: Named) => {
    const right = open === key || sure.includes(`${key} ${plain(text[key])}`) ? undefined : meant(text[key], known(key)) || (key === "area" ? meant(text.area, world) : undefined);
    return right && <Hint yes="Yes" onYes={() => put(key, right)} onNo={() => agree(`${key} ${plain(text[key])}`)}>Did you mean <b>{right}</b>?</Hint>;
  };
  const typing = (key: Exclude<Named, "place">, icon: IconName, name: string, hint?: string) => <>{line(key, icon, name, text[key], <Typed name={name} hint={hint} value={text[key]} known={known(key)} more={key === "area" ? world : undefined} onChange={(value) => put(key, value)} close={shut} keep={() => agree(`${key} ${plain(text[key])}`)} />)}{doubt(key)}</>;
  const choosing = (field: Drawn, icon: IconName, name: string) => has(field) && line(field, lookOf(field, text[field])?.icon || icon, name, lookOf(field, text[field])?.label || "", <Options list={optionsOf(field)} value={text[field]} onPick={(value) => { put(field, value); shut(); }} />);
  const number = (field: NumberField, icon: IconName) => <NumberLine icon={icon} name={units[field][0]} unit={units[field][1]} value={text[field]} onChange={(value) => put(field, value)} />;
  const big = (field: "depth" | "minutes") => has(field) && <label className="number"><span><span className="as-wide" data-text={text[field] || "–"}><input size={1} aria-label={units[field].join(", ")} inputMode="decimal" value={text[field]} placeholder="–" onChange={(event) => put(field, event.target.value)} /></span><i>{units[field][1]}</i></span>{units[field][0]}</label>;
  const depth = toNumber(text.depth, "depth");
  // A module only matters in a course that has them, or when this dive already has one.
  const train = trainedOn({ module, note: text.note });
  const trains = Boolean(train) || (group?.kind === "course" && ["advanced", "adventure", "specialty", "other"].includes(courseOf(group).id));
  const learning = group?.kind === "course" || Boolean(dive?.skills.length);
  const groups = log.groups.filter((one) => one.id === text.group || !one.example || log.examples).sort((a, b) => Number(b.id === text.group) - Number(a.id === text.group) || b.changed - a.changed);
  // Another dive in the same week, close by or with the same school? Then this one may belong with it.
  const kin = text.group ? [] : kinOf(log.dives.filter((one) => !one.example || log.examples), { ...text, id: dive?.id });
  const trip = kin.map((one) => groupOf(one.dive.group)).find((one) => one && !sure.includes(one.id));
  const loose = kin.filter((one) => !one.dive.group);
  const near = kin.find((one) => (trip ? one.dive.group === trip.id : !one.dive.group));
  const belongs = near && (trip || !sure.includes("trip")) && <Hint yes={trip ? "Add it" : "Make a trip"} onYes={() => { if (trip) return join(trip.id); setMates(loose.map((one) => one.dive.id)); setAsking("group"); }} onNo={() => agree(trip ? trip.id : "trip")}>{trip ? <>Does this belong with <b>{trip.name}</b>?</> : <>Together with <b>{titleOf(near.dive)}</b>{loose.length > 1 && ` and ${loose.length - 1} more`}?</>}<small>{near.why[0].toUpperCase() + near.why.slice(1)}, {near.days ? `${near.days} ${near.days === 1 ? "day" : "days"} apart` : "on the same day"}</small></Hint>;
  // On the days of a trip you planned: the first dive makes it a trip in your logs, and the next ones go along.
  const later = text.date > today(), planned = tripOn(log.profile.trips, text.date);
  const onTrip = !later && planned && !group && !sure.includes(planned.id) && <Hint yes="Yes" onYes={() => {
    if (planned.group && groupOf(planned.group)) return join(planned.group);
    const next = cleanGroup({ ...Object.fromEntries(shared.map((key) => [key, ""])), id: newId(), kind: "trip", name: `${placeOf(planned) || "Trip"} ${planned.date.slice(0, 4)}`, area: planned.area })!;
    if (!log.saveGroup(next)) return;
    log.setProfile({ ...log.profile, trips: log.profile.trips!.map((one) => (one.id === planned.id ? { ...one, group: next.id } : one)) });
    setFresh(next.id);
  }} onNo={() => agree(planned.id)}>Part of your trip to <b>{placeOf(planned) || "go diving"}</b>?</Hint>;
  const deeper = (label: string) => <button type="button" className="deeper" onClick={(event) => event.currentTarget.closest("section")?.nextElementSibling?.scrollIntoView({ behavior: moves() ? "smooth" : "auto" })}>{label}<i aria-hidden="true" /></button>;
  const surface = (["entry", "night", "weather", "waves", "swell", "time"] as const).some(has);
  const goingDown = (["depth", "minutes", "current", "sight", "vis", "temp"] as const).some(has);
  const onReef = has("animals") || learning;
  return (
    <div className="backdrop">
      <Dialog as="form" className={`sheet form dive-down ${night ? "night" : ""}`} onClose={leave} data-weather={text.weather} data-waves={text.waves} data-current={text.current} data-sight={text.sight} onScroll={scroll} {...stops} onSubmit={(event) => void submit(event)} aria-label={dive ? "Edit dive" : "Log a dive"}>
        <Descent />
        <div className="form-bar">{(dive || changed) && <button type="submit" className="primary">Save</button>}<button type="button" className="close" onClick={leave} aria-label="Close"><Icon name="close" size={18} /></button>{problem && <p className="problem" role="alert">{problem}</p>}</div>
        <section className="start">
          <Shop />
          <h1>{dive ? "Edit dive" : "Dive in"}</h1>
          <input className="site" aria-label="Dive site" value={text.place} onChange={(event) => put("place", event.target.value)} onFocus={() => setOpen("place")} autoComplete="off" placeholder="Where was it?" onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); shut(); } }} />
          {open === "place" && text.place.trim() && !known("place").some((name) => name === text.place) && <div className="menu sites"><Names value={text.place} known={known("place")} onPick={(name) => { const there = log.dives.find((one) => plain(one.place) === plain(name)); setText((now) => ({ ...now, place: name, area: now.area || there?.area || "" })); shut(); }} keep={() => { agree(`place ${plain(text.place)}`); shut(); }} /></div>}
          {doubt("place")}
          {!dive && !group && last && !text.place && <button type="button" className="same" onClick={() => setText((now) => ({ ...now, ...Object.fromEntries(["place", ...shared].map((key) => [key, last[key as "place"]])) }))}>Same place and buddy as {titleOf(last)}</button>}
          <div className="lines-list">
            {line("date", "day", "Day", text.date === today() ? "Today" : text.date ? spellDate(text.date) : "", <input type="date" aria-label="Date" value={text.date} onChange={(event) => { if (event.target.value) put("date", event.target.value); }} />)}
            {later && <Hint yes="Plan a trip" onYes={() => plan({ date: text.date, area: text.area })} onNo={() => put("date", today())}>That day is still to come. Your dives come later.</Hint>}
            {typing("area", "globe", "Country or area", "Bali, Indonesia")}
            {line("group", "trip", "Trip or course", group?.name || "", <><Options list={groups.map((one) => ({ value: one.id, label: one.name, icon: one.kind }))} value={text.group} onPick={(id) => { join(id); shut(); }} /><button type="button" className="option" onClick={() => { shut(); setAsking("group"); }}><Icon name="plus" size={20} />New group</button></>)}
            {trains && line("module", "course", isRefresher(train) ? "Refresher" : "Module", train, <Modules value={train} course={group?.kind === "course" ? courseOf(group) : undefined} agency={group?.kind === "course" ? agencyOf(group) : undefined} mine={[...new Set(log.dives.map((one) => one.module || "").filter((name) => name && name !== "none" && !isRefresher(name)))]} had={modulesOf(log.dives.filter((one) => one.group === text.group && one.id !== dive?.id)).map((one) => one.name)} onPick={(name) => { setModule(name || "none"); shut(); }} close={shut} />)}
            {onTrip || (!later && belongs)}
            {typing("school", "school", "School")}
            {has("buddy") && <>{line("buddy", "buddy", "Buddy", text.buddy, <People value={text.buddy} known={known("buddy")} onChange={(value) => put("buddy", value)} close={shut} />)}{doubt("buddy")}</>}
            {group?.kind !== "course" && choosing("led", "guide", "Guide")}
          </div>
          <Gear />
          {deeper(surface ? "To the water" : "Dive deeper")}
        </section>
        {surface && <section className="surface">
          <Air night={night} entry={text.entry} />
          <h2><em>0 m</em>At the surface</h2>
          <div className="lines-list">
            {has("time") && line("time", "clock", "Start time", text.time, <input type="time" aria-label="Start time" value={text.time} onChange={(event) => put("time", event.target.value)} />)}
            {choosing("entry", "boat", "Went in from")}
            {has("night") && line("night", night ? "moon" : "sun", "Day or night", night ? "night" : "day", <Options list={[{ value: "day", label: "day", icon: "sun" }, { value: "night", label: "night", icon: "moon" }]} value={night ? "night" : "day"} onPick={(value) => { setNight(value === "night"); shut(); }} />)}
            {choosing("weather", "partly", "Weather")}{choosing("waves", "water2", "Waves")}{choosing("swell", "water3", "Swell")}
          </div>
          {deeper("Dive deeper")}
        </section>}
        {goingDown && <section className="going-down">
          <View />
          <h2><em aria-hidden="true">↓</em>The dive</h2>
          <div className="numbers">{big("depth")}{big("minutes")}</div>
          <div className="lines-list">{choosing("current", "wave", "Current")}{choosing("sight", "high", "Visibility")}{has("vis") && number("vis", "search")}{has("temp") && number("temp", "warm")}</div>
          {deeper(onReef ? "To the reef" : "Back up")}
        </section>}
        {onReef && <section className="reef">
          <h2><em>{depth ? `${depth} m` : "↓"}</em>{has("animals") ? "Who did you meet?" : "On the reef"}</h2>
          {has("animals") && <div className="who"><Pick label="Who did you meet?" hint="Search, or type any animal" chosen={animals} all={allAnimals} typed={typed} setTyped={setTyped} onChange={setAnimals} mark={(name) => <Animal name={name} />} /><button type="button" className="unsure" onClick={() => setGuessing(true)}>Not sure which one it was?</button></div>}
          {learning && <Pick label="What did you learn?" hint="Search, or type a skill" chosen={skills} all={allSkills} typed={typedSkill} setTyped={setTypedSkill} onChange={setSkills} />}
          <Seabed />
          {deeper("Back up")}
        </section>}
        <section className="coming-up">
          <h2><em>5 m</em>{has("feel") ? "How was it?" : "Safety stop"}</h2>
          {has("feel") && <div className="faces" role="group" aria-label="How was it?">{choices.feel.map((feel) => <button type="button" key={feel} aria-pressed={text.feel === feel} onClick={() => put("feel", text.feel === feel ? "" : feel)}><Face feel={feel} size={50} quiet />{feelings[feel]}</button>)}</div>}
          {has("stop") && <div className="setting"><b>I made a safety stop</b><Switch label="I made a safety stop" checked={stop} onChange={setStop} /></div>}
          {has("stop") && stop && <div className="halts">
            {halts.map((one, index) => <div key={index}><span>{halts.length > 1 ? `Stop ${index + 1}` : "At"}</span>{(["depth", "minutes"] as const).map((key) => <label key={key}><input aria-label={`Stop ${index + 1}, ${key === "depth" ? "m" : "min"}`} inputMode="decimal" value={one[key]} placeholder={index ? "–" : key === "depth" ? "5" : "3"} onChange={(event) => setHalts(halts.map((other, at) => (at === index ? { ...other, [key]: event.target.value } : other)))} />{key === "depth" ? "m" : "min"}</label>)}{halts.length > 1 && <button type="button" aria-label={`Remove stop ${index + 1}`} onClick={() => setHalts(halts.filter((_, at) => at !== index))}><Icon name="close" size={15} /></button>}</div>)}
            {halts.length < MOST_STOPS && <button type="button" className="more" onClick={() => setHalts([...halts, { depth: "", minutes: "" }])}><Icon name="plus" size={17} />Another stop</button>}
          </div>}
          {has("note") && <label className="note">Your story<textarea value={text.note} onChange={(event) => put("note", event.target.value)} placeholder="What do you want to remember?" /></label>}
          <PhotoPick photos={photos} onChange={setPicked} />
          <Shoal className="low" />
          {deeper("To the surface")}
        </section>
        <section className="back-up">
          <Air night={night} entry={text.entry} />
          <h2><em>0 m</em>Back up</h2>
          {(has("gear") || has("air")) && <p className="sub">Your gear and your air</p>}
          {usual && <button type="button" className="same" onClick={() => setText((now) => ({ ...now, ...usual.kit }))}>{usual.name}</button>}
          <div className="lines-list">
            {has("gear") && <>{line("suit", "suit", "Suit", text.suit, <Options list={suits.map((suit) => ({ value: suit, label: suit }))} value={text.suit} onPick={(value) => { put("suit", value); shut(); }} />)}{typing("tank", "tank", "Tank", "Aluminium, 11 l")}{typing("weight", "weight", "Weights", "6 kg, just right")}{typing("gear", "plus", "Other gear", "Hood, gloves, a torch")}</>}
            {has("air") && <>{number("airIn", "gauge")}{number("airOut", "gauge")}</>}
          </div>
          <button type="submit" className="primary big">{dive ? "Save" : "Log this dive"}</button>
          {remove && <div className="little"><button type="button" onClick={remove}>Delete this dive</button></div>}
          <p className="tip">{group ? `The school, gear and buddy come from ${group.name}. What you change here is only for this dive.` : "You choose what this form asks in Settings, under Logs."}</p>
        </section>
      </Dialog>
      {asking === "leave" && <Popup title="Leave without saving?" onClose={() => setAsking("")}><p>What you filled in will be gone.</p><div className="actions"><button type="button" className="plain danger" onClick={close}>Leave</button><button type="button" className="primary" onClick={() => setAsking("")}>Keep writing</button></div></Popup>}
      {asking === "group" && <GroupForm log={log} from={text} name={mates.length ? text.area.split(",")[0] : ""} close={() => { setAsking(""); setMates([]); }} saved={(id) => { setAsking(""); if (mates.length) log.gather(mates, id); setMates([]); setFresh(id); }} />}
      {guessing && <AiGuess where={[text.place, text.area].filter(Boolean).join(", ")} depth={text.depth} close={() => setGuessing(false)} choose={(name) => { setGuessing(false); setAnimals([...animals.filter((one) => one.toLowerCase() !== name.toLowerCase()), name]); }} />}
    </div>
  );
}
