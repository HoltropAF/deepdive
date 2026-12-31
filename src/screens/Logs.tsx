import { useState } from "react";
import { Animal, DiveCard, Search } from "../components/Bits";
import { Icon } from "../components/Icon";
import { Stamp } from "../components/Stamp";
import { Stairs } from "../components/Water";
import { spellDate, spellSpan, titleOf, today, type Dive, type Group } from "../dives";
import { useTabSwipe } from "../components/useTabSwipe";
import { plain } from "../names";
import { ahead, lastDay, sayTrip } from "../trip";
import { useDepth } from "../light";
import type { Log } from "../useLog";
import { Scene } from "../scenes/Scene";
import { hasLights, highlight, placeOf } from "../scenes/places";
import { read, write } from "../storage";
import { pictureOf } from "../wildlife";
import { DiveCalendar } from "./DiveCalendar";
import { DiveTable, Filters, passes, type Picked, type Sort } from "./DiveTable";
import { GroupRow } from "./GroupSheet";
import { Training } from "./Training";

function GroupCard({ log, group, dives, startOpen, open, openGroup }: { log: Log; group: Group; dives: Dive[]; startOpen: boolean; open: (dive: Dive) => void; openGroup: (id: string) => void }) {
  const [shown, setShown] = useState(() => startOpen || matchMedia("(min-width:640px)").matches);
  const best = highlight(dives, log.dives[log.dives.length - 1]);
  const animals = [...new Set([...dives].reverse().flatMap((dive) => dive.animals))];
  return (
    <article className="group-card">
      <button type="button" className="poster" onClick={() => openGroup(group.id)}>
        <Scene place={placeOf(dives, group)} lights={dives.some(hasLights)} animals={animals}><Stamp group={group} dives={dives} />
          <span className="caption"><b>{group.name}</b><small>{dives.length ? `${spellSpan(dives[0].date, dives[dives.length - 1].date)} · ${dives.length} ${dives.length === 1 ? "dive" : "dives"}` : "No dives in it yet"}</small>{best && <small>Highlight: {best}</small>}</span>
        </Scene>
      </button>
      <Stairs dives={dives} open={open} />
      {dives.length > 0 && <div className="group-dives">
      {shown && dives.map((dive, index) => <GroupRow key={dive.id} dive={dive} group={group} index={index} number={log.numbers.get(dive.id)} open={open} />)}
      <button type="button" className="group-more" aria-expanded={shown} onClick={() => setShown(!shown)}>{shown ? "Hide the dives" : "Show the dives"}</button></div>}
    </article>
  );
}

// The same on one line: tap it for its dives.
function GroupLine({ log, group, dives, open, openGroup }: { log: Log; group: Group; dives: Dive[]; open: (dive: Dive) => void; openGroup: (id: string) => void }) {
  const [shown, setShown] = useState(false);
  const deepest = Math.max(0, ...dives.map((dive) => dive.depth || 0)), face = [...dives].reverse().flatMap((dive) => dive.animals).find(pictureOf);
  return (
    <article className="line-card">
      <button type="button" className="log-line" aria-expanded={shown} onClick={() => (dives.length ? setShown(!shown) : openGroup(group.id))}>
        <span className="line-face">{face ? <Animal name={face} /> : <Icon name={group.kind} size={20} />}</span>
        <span><b>{group.name}</b><small>{dives.length ? `${spellSpan(dives[0].date, dives[dives.length - 1].date)} · ${dives.length} ${dives.length === 1 ? "dive" : "dives"}` : "No dives in it yet"}</small></span>
        <em>{deepest > 0 && `${deepest} m`}</em><i aria-hidden="true" />
      </button>
      {shown && <div className="line-dives">{dives.map((dive, index) => <GroupRow key={dive.id} dive={dive} group={group} index={index} number={log.numbers.get(dive.id)} open={open} />)}<button type="button" className="group-more" onClick={() => openGroup(group.id)}>Open {group.kind === "course" ? "the course" : "the trip"} ›</button></div>}
    </article>
  );
}
const DiveLine = ({ dive, number, open }: { dive: Dive; number?: number; open: (dive: Dive) => void }) => {
  const face = dive.animals.find(pictureOf);
  return <article className="line-card"><button type="button" className="log-line" onClick={() => open(dive)}><span className="line-face">{face ? <Animal name={face} /> : <Icon name="wave" size={20} />}</span><span><b>{titleOf(dive)}</b><small>{number ? `Dive ${number} · ` : ""}{spellDate(dive.date)}</small></span><em>{dive.depth !== undefined && `${dive.depth} m`}</em></button></article>;
};

type View = "sets" | "all" | "training" | "calendar";
export function Logs({ log, add, open, openGroup, newGroup, newCourse, plan }: { log: Log; add: () => void; open: (dive: Dive) => void; openGroup: (id: string) => void; newGroup: () => void; newCourse: (course: string, agency?: "padi" | "ssi", name?: string, to?: number) => void; plan: (id?: string) => void }) {
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  // The calendar is only there for who switched it on in Settings.
  const [calendar] = useState(() => read("dd-calendar", false));
  const [view, setView] = useState<View>(() => { const last = read<View>("dd-logs", "sets"); return last === "calendar" && !calendar ? "sets" : last; });
  const [sort, setSort] = useState<Sort>(() => read<Sort>("dd-sort", { by: "date", up: false }));
  const [picked, setPicked] = useState<Picked>({});
  const [small, setSmall] = useState(() => read("dd-small-trips", false));
  const look = (next: typeof view) => { setView(next); write("dd-logs", next); window.scrollTo(0, 0); };
  const views = ([["sets", "Trips"], ["all", "All dives"], ["training", "Training"], ["calendar", "Calendar"]] as const).filter(([id]) => id !== "calendar" || calendar);
  useDepth(views.findIndex(([id]) => id === view), views.length);
  const swipe = useTabSwipe((by) => { const next = views[views.findIndex(([id]) => id === view) + by]; if (next) look(next[0]); });
  const wanted = query.trim().toLowerCase();
  const list = log.dives.filter((dive) => !wanted || [dive.place, dive.school, dive.area, dive.buddy, dive.note, dive.gear, dive.module, log.groups.find((group) => group.id === dive.group)?.name, dive.night && "night dive", ...dive.animals, ...dive.skills].join(" ").toLowerCase().includes(wanted));
  const years = [...new Set(list.map((dive) => dive.date.slice(0, 4)))];
  // A group stands where its newest dive would.
  const groups = log.groups.filter((group) => !group.example || log.examples).map((group) => ({ group, dives: log.dives.filter((dive) => dive.group === group.id).reverse() }));
  // A certificate without dives only stands in Training.
  const empty = groups.filter((one) => !one.dives.length && !one.group.passed);
  const newest = log.dives.find((dive) => dive.group)?.group;
  const areas = new Set(log.dives.map((dive) => plain(dive.area)).filter(Boolean)).size;
  return (<>
    <section className="page" {...swipe}>
      <header className="head"><h1>Logs</h1><button type="button" className="round" aria-label="Search" aria-expanded={searching} onClick={() => { setSearching(!searching); setQuery(""); }}><Icon name="search" /></button></header>
      <p className="sub">{log.dives.length} {log.dives.length === 1 ? "dive" : "dives"}{areas > 0 && ` · ${areas} ${areas === 1 ? "area" : "areas"}`}</p>
      {(log.dives.length > 0 || groups.length > 0) && <div className="line-tabs" role="tablist" aria-label="Your dives">{views.map(([id, name]) => <button type="button" role="tab" key={id} aria-selected={view === id} onClick={() => look(id)}>{name}</button>)}</div>}
      {searching && <Search value={query} onChange={setQuery} label="A place, a buddy, an animal" autoFocus />}
      {!log.dives.length && <p className="empty">Your dives will be here, the newest first.</p>}
      {wanted && !list.length && <p className="empty">Nothing found. Try another word.</p>}
      {view === "all" && list.length > 0 && <><Filters dives={list} picked={picked} setPicked={setPicked} /><DiveTable log={log} dives={list.filter((dive) => passes(dive, picked))} sort={sort} setSort={(next) => { setSort(next); write("dd-sort", next); }} open={open} /></>}
      {view === "calendar" && list.length > 0 && <DiveCalendar log={log} dives={list} open={open} />}
      {view === "training" && !wanted && <Training log={log} open={open} openGroup={openGroup} newCourse={newCourse} plan={plan} />}
      {view === "sets" && <>
      {!wanted && <div className="coming">
        {ahead(log.profile.trips, today()).map((trip) => <button type="button" key={trip.id} onClick={() => plan(trip.id)}><Icon name="trip" size={22} /><span><b>{trip.area.split(",")[0] || "Going diving"}</b><small>{spellSpan(trip.date, lastDay(trip))}</small></span><em>{trip.date > today() ? sayTrip({ ...trip, area: "" }, today()).replace(" until you go diving", "") : "now"} ›</em></button>)}
        <button type="button" className="new" onClick={() => plan()}><Icon name="plus" size={20} /><span><b>Plan a trip</b></span></button>
        {log.dives.length > 0 && <button type="button" className="size" aria-pressed={small} onClick={() => { setSmall(!small); write("dd-small-trips", !small); }}><Icon name={small ? "cards" : "lines"} size={20} />{small ? "Large" : "Compact"}</button>}
      </div>}
      {!wanted && empty.length > 0 && <div className={`dive-list first ${small ? "small" : ""}`}>{empty.map(({ group }) => small ? <GroupLine key={group.id} log={log} group={group} dives={[]} open={open} openGroup={openGroup} /> : <GroupCard key={group.id} log={log} group={group} dives={[]} startOpen={false} open={open} openGroup={openGroup} />)}</div>}
      {years.map((year) => {
        const those = list.filter((dive) => dive.date.startsWith(year));
        return (
          <section key={year}>
            <h2 className="year">{year}<small>{those.length} {those.length === 1 ? "dive" : "dives"}</small></h2>
            <div className={`dive-list ${small ? "small" : ""}`}>{those.map((dive) => {
              const mine = wanted ? undefined : groups.find((one) => one.group.id === dive.group);
              if (small && !mine) return <DiveLine key={dive.id} dive={dive} number={log.numbers.get(dive.id)} open={open} />;
              if (!mine) return <DiveCard key={dive.id} dive={dive} number={log.numbers.get(dive.id)} open={open} />;
              return mine.dives[mine.dives.length - 1].id === dive.id && (small ? <GroupLine key={mine.group.id} log={log} group={mine.group} dives={mine.dives} open={open} openGroup={openGroup} /> : <GroupCard key={mine.group.id} log={log} group={mine.group} dives={mine.dives} startOpen={mine.group.id === newest} open={open} openGroup={openGroup} />);
            })}</div>
          </section>
        );
      })}
      {!wanted && log.dives.length > 0 && <button type="button" className="plain wide" onClick={newGroup}><Icon name="plus" size={18} />Group dives together</button>}
      </>}
    </section>
    {/* Outside the page, which moves a little when it opens. */}
    <button type="button" className="add" onClick={add} aria-label="Log a dive"><Icon name="plus" size={28} /></button>
  </>);
}
