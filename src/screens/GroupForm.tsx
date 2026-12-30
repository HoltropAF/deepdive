import { useState, type FormEvent } from "react";
import { Segmented } from "../components/Choice";
import { Dialog } from "../components/Dialog";
import { GearFields, Tiles } from "../components/Fields";
import { Icon } from "../components/Icon";
import { Popup } from "../components/Popup";
import { Names } from "../components/Lines";
import { knownNames, plain, world } from "../names";
import { cleanGroup, shared, type Dive, type Group } from "../dives";
import type { Log } from "../useLog";

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const kinds = [{ value: "course", label: "Course", mark: <Icon name="course" size={17} /> }, { value: "trip", label: "Trip", mark: <Icon name="trip" size={17} /> }, { value: "school", label: "School", mark: <Icon name="school" size={17} /> }] satisfies Array<{ value: Group["kind"]; label: string; mark: React.ReactNode }>;

// A field that offers the names you already have while you type.
function NameInput({ value, known, more, onChange, placeholder }: { value: string; known: string[]; more?: string[]; onChange: (value: string) => void; placeholder?: string }) {
  const [busy, setBusy] = useState(false);
  const done = known.some((name) => name === value);
  return <span className="name-input"><input value={value} placeholder={placeholder} autoComplete="off" onFocus={() => setBusy(true)} onBlur={() => window.setTimeout(() => setBusy(false), 180)} onChange={(event) => { onChange(event.target.value); setBusy(true); }} />{busy && plain(value) && !done && <span className="name-menu"><Names value={value} known={known} more={more} onPick={(name) => { onChange(name || value); setBusy(false); }} /></span>}</span>;
}

// `from` is the dive you are logging: a new group starts with what it already says.
export function GroupForm({ log, group, from, name = "", close, saved }: { log: Log; group?: Group; from?: Pick<Dive, (typeof shared)[number]>; name?: string; close: () => void; saved: (id: string) => void }) {
  const [start] = useState(() => ({ name: group?.name || name, kind: group?.kind || ("trip" as const), ...Object.fromEntries(shared.map((key) => [key, group?.[key] || from?.[key] || ""])) }) as Pick<Group, "name" | "kind" | (typeof shared)[number]>);
  const [text, setText] = useState(start);
  const [problem, setProblem] = useState("");
  const [asking, setAsking] = useState(false);
  const put = (key: keyof typeof start, value: string) => setText((now) => ({ ...now, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const next = cleanGroup({ ...text, id: group?.id || newId() });
    if (!next) return setProblem("Give the group a name first.");
    if (log.saveGroup(next)) saved(next.id);
  };
  const leave = () => (JSON.stringify(start) === JSON.stringify(text) ? close() : setAsking(true));
  return (
    <div className="backdrop">
      <Dialog as="form" className="sheet form" onClose={leave} onSubmit={submit} aria-label={group ? "Edit group" : "New group"}>
        <button type="button" className="close" onClick={leave} aria-label="Close"><Icon name="close" size={18} /></button>
        <h1>{group ? "Edit group" : "New group"}</h1>
        <p className="sub">What you fill in here counts for all its dives. One dive can still be different.</p>
        <label>Name<input value={text.name} onChange={(event) => { put("name", event.target.value); setProblem(""); }} placeholder="Open Water course" maxLength={80} /></label>
        <div className="kinds"><Segmented label="Kind of group" value={text.kind} options={kinds} onChange={(kind) => put("kind", kind)} /></div>
        <label>School<NameInput known={knownNames(log.dives, log.groups, "school")} value={text.school} onChange={(value) => put("school", value)} placeholder="Who did you dive with?" /></label>
        <label>Country or area<NameInput known={knownNames(log.dives, log.groups, "area")} more={world} value={text.area} onChange={(value) => put("area", value)} /></label>
        <Tiles field="entry" value={text.entry} onChange={(value) => put("entry", value)} />
        <GearFields value={text} put={put} />
        <label>Buddy<NameInput known={knownNames(log.dives, log.groups, "buddy")} value={text.buddy} onChange={(value) => put("buddy", value)} /></label>
        {problem && <p className="problem" role="alert">{problem}</p>}
        <button type="submit" className="primary big">{group ? "Save" : "Make this group"}</button>
      </Dialog>
      {asking && <Popup title="Leave without saving?" onClose={() => setAsking(false)}><p>What you filled in will be gone.</p><div className="actions"><button type="button" className="plain danger" onClick={close}>Leave</button><button type="button" className="primary" onClick={() => setAsking(false)}>Keep writing</button></div></Popup>}
    </div>
  );
}
