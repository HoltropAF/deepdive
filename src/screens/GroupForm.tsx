import { useState, type FormEvent } from "react";
import { Segmented } from "../components/Choice";
import { Dialog } from "../components/Dialog";
import { Icon, type IconName } from "../components/Icon";
import { Popup } from "../components/Popup";
import { Line, Options, People, Typed } from "../components/Lines";
import { agencyNow, agencyOf, type Agency, courseOf, coursesNow, refresherNow } from "../training";
import { knownNames, world } from "../names";
import { cleanGroup, shared, spellDate, today, type Dive, type Group } from "../dives";
import type { Log } from "../useLog";
import { optionsOf, suits } from "./words";

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const kinds = [{ value: "course", label: "Course", mark: <Icon name="course" size={17} /> }, { value: "trip", label: "Trip", mark: <Icon name="trip" size={17} /> }, { value: "school", label: "School", mark: <Icon name="school" size={17} /> }] satisfies Array<{ value: Group["kind"]; label: string; mark: React.ReactNode }>;

// `from` is the dive you are logging: a new group starts with what it already says.
export function GroupForm({ log, group, from, name = "", course = "", agency: whose, to, close, saved }: { to?: number; log: Log; group?: Group; course?: string; agency?: Agency; from?: Pick<Dive, (typeof shared)[number]>; name?: string; close: () => void; saved: (id: string) => void }) {
  const listOf = (agency: Agency) => ((group ? group.course || courseOf(group).id : course) === "refresher" ? [refresherNow(agency)] : coursesNow(agency));
  const [start] = useState(() => ({ name: group?.name || name || listOf((whose || agencyNow())).find((one) => one.id === course && one.id !== "other")?.name || "", kind: group?.kind || (course ? "course" as const : "trip" as const), course: group ? group.course || (group.kind === "course" ? courseOf(group).id : "") : course, passed: group?.passed || "", limit: group?.limit ? String(group.limit) : to ? String(to) : "", number: group?.number || "", agency: group?.kind === "course" ? agencyOf(group) : (whose || agencyNow()), ...Object.fromEntries(shared.map((key) => [key, group?.[key] || from?.[key] || ""])) }) as Pick<Group, "name" | "kind" | (typeof shared)[number]> & { course: string; passed: string; limit: string; number: string; agency: Agency });
  const [text, setText] = useState(start);
  const [line, setLine] = useState("");
  const courses = listOf(text.agency);
  const which = courses.find((one) => one.id === text.course);
  const [problem, setProblem] = useState("");
  const [asking, setAsking] = useState(false);
  const put = (key: keyof typeof start, value: string) => setText((now) => ({ ...now, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const next = cleanGroup({ ...text, ...(text.kind === "course" ? {} : { course: "", passed: "", limit: "", number: "", agency: "" }), id: group?.id || newId() });
    if (!next) return setProblem("Give the group a name first.");
    if (log.saveGroup(next)) saved(next.id);
  };
  const leave = () => (JSON.stringify(start) === JSON.stringify(text) ? close() : setAsking(true));
  // What you used on other dives is offered while you type.
  const typing = (key: "school" | "area" | "tank" | "weight" | "gear", icon: IconName, name: string, hint: string, more?: string[]) => <Line id={key} icon={icon} name={name} value={text[key]} open={line} setOpen={setLine}><Typed name={name} hint={hint} value={text[key]} known={key === "school" || key === "area" ? knownNames(log.dives, log.groups, key) : [...new Set(log.dives.map((dive) => dive[key]).filter(Boolean))]} more={more} onChange={(value) => put(key, value)} close={() => setLine("")} keep={() => setLine("")} /></Line>;
  return (
    <div className="backdrop">
      <Dialog as="form" className="sheet form" onClose={leave} onSubmit={submit} aria-label={group ? "Edit group" : "New group"}>
        <button type="button" className="close" onClick={leave} aria-label="Close"><Icon name="close" size={18} /></button>
        <h1>{group ? "Edit group" : "New group"}</h1>
        <p className="sub">What you fill in here counts for all its dives. One dive can still be different.</p>
        <label>Name<input value={text.name} onChange={(event) => { put("name", event.target.value); setProblem(""); }} placeholder="Open Water course" maxLength={80} /></label>
        <div className="kinds"><Segmented label="Kind of group" value={text.kind} options={kinds} onChange={(kind) => put("kind", kind)} /></div>
        {text.kind === "course" && <div className="lines-list">
          <Line id="course" icon="course" name="Which course" value={which?.name || ""} open={line} setOpen={setLine}>{courses.map((one) => <button type="button" className="option" key={one.id} aria-pressed={one.id === text.course} onClick={() => { setText((now) => ({ ...now, course: one.id, name: !now.name || now.name === which?.name ? (one.id === "other" ? "" : one.name) : now.name })); setLine(""); }}><Icon name={one.icon} size={20} />{one.name}</button>)}</Line>
          <div className="line"><div className="cell"><Icon name="school" size={21} /><span>Course of</span><Segmented label="Course of" value={text.agency} options={[{ value: "padi", label: "PADI" }, { value: "ssi", label: "SSI" }]} onChange={(agency) => setText((now) => ({ ...now, agency }))} /></div></div>
          <Line id="passed" icon="done" name={which?.id === "refresher" || which?.id === "try" ? "Done on" : "Got my certificate"} value={text.passed ? spellDate(text.passed) : ""} open={line} setOpen={setLine}><input type="date" aria-label="Date" value={text.passed} max={today()} onChange={(event) => put("passed", event.target.value)} /></Line>
          {which && (which.to || ["other", "specialty"].includes(which.id)) && <label className="line"><span className="cell"><Icon name="dive" size={21} /><span>I can go to</span><input inputMode="decimal" aria-label="I can go to, m" value={text.limit} placeholder={which.to ? String(which.to) : "add"} onChange={(event) => put("limit", event.target.value)} /><i>m</i></span></label>}
          <Line id="number" icon="pen" name="Certificate number" value={text.number} open={line} setOpen={setLine}><input aria-label="Certificate number" value={text.number} maxLength={40} autoComplete="off" placeholder="If you like" onChange={(event) => put("number", event.target.value)} /></Line>
        </div>}
        <div className="lines-list">
          {typing("school", "school", "School", "Who did you dive with?")}
          {typing("area", "globe", "Country or area", "Bali, Indonesia", world)}
          <Line id="entry" icon="boat" name="Went in from" value={optionsOf("entry").find((one) => one.value === text.entry)?.label || ""} open={line} setOpen={setLine}><Options list={optionsOf("entry")} value={text.entry} onPick={(value) => { put("entry", value); setLine(""); }} /></Line>
          <Line id="buddy" icon="buddy" name="Buddy" value={text.buddy} open={line} setOpen={setLine}><People value={text.buddy} known={knownNames(log.dives, log.groups, "buddy")} onChange={(value) => put("buddy", value)} close={() => setLine("")} /></Line>
          <Line id="suit" icon="suit" name="Suit" value={text.suit} open={line} setOpen={setLine}><Options list={suits.map((suit) => ({ value: suit, label: suit }))} value={text.suit} onPick={(value) => { put("suit", value); setLine(""); }} /></Line>
          {typing("tank", "tank", "Tank", "Aluminium, 11 l")}
          {typing("weight", "weight", "Weights", "6 kg, just right")}
          {typing("gear", "plus", "Other gear", "Hood, gloves, a torch")}
        </div>
        {problem && <p className="problem" role="alert">{problem}</p>}
        <button type="submit" className="primary big">{group ? "Save" : "Make this group"}</button>
      </Dialog>
      {asking && <Popup title="Leave without saving?" onClose={() => setAsking(false)}><p>What you filled in will be gone.</p><div className="actions"><button type="button" className="plain danger" onClick={close}>Leave</button><button type="button" className="primary" onClick={() => setAsking(false)}>Keep writing</button></div></Popup>}
    </div>
  );
}
