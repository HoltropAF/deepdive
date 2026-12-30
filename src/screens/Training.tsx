// Everything you learned as one line going down: courses with their modules, and what could come next. Below it is what
// keeps it fresh: how long ago your last dive was, and the refreshers you did.
import { useState } from "react";
import { Icon } from "../components/Icon";
import { Line } from "../components/Lines";
import { Popup } from "../components/Popup";
import { read, write } from "../storage";
import { spellDate, titleOf, today, type Dive } from "../dives";
import { agencyNow, aheadOf, coursesNow, FRESH, freshness, mayGo, monthsLater, names, refresherNow, refreshersOf, stopsOf, type Stop } from "../training";
import type { Log } from "../useLog";

const dived = (many: number) => `${many} ${many === 1 ? "dive" : "dives"}`;
// How long ago it was, whether you are still fresh, and what that means for the day you go diving again.
function Fresh({ log, again, show, add }: { log: Log; again: Stop[]; show: (one: Stop) => void; add: () => void }) {
  const [listed, setListed] = useState(false);
  const [asking, setAsking] = useState(false);
  const [going, setGoing] = useState(() => { const day = read("dd-going", ""); return day >= today() ? day : ""; });
  const dive = log.dives.map((one) => one.date).sort().at(-1), last = [dive, again[0]?.date].filter((one): one is string => Boolean(one)).sort().at(-1);
  const now = last ? freshness(last, today()) : undefined, then = last && going ? freshness(last, going) : undefined;
  const pick = (day: string) => { setGoing(day); write("dd-going", day); };
  const until = last && spellDate(monthsLater(last, FRESH.good));
  return (
    <section className="fresh">
      <h2>Keeping it fresh</h2>
      {now && <>
        <p className="count"><b>{now.count}</b><span>{now.unit} since your last {last === dive ? "dive" : "refresher"}<small>{spellDate(last!)}</small></span></p>
        <div className="gauge" role="img" aria-label={`${now.count} ${now.unit}. Half a year and a year are marked`}><i style={{ left: `${Math.min(100, (now.months / 18) * 100)}%` }} /><small style={{ left: `${(FRESH.good / 18) * 100}%` }}>6 months</small><small style={{ left: `${(FRESH.long / 18) * 100}%` }}>a year</small></div>
        <p>{now.level === "fresh" ? <>Still fresh. From <b>{until}</b> on, a refresher is a good idea.</> : now.level === "rusty" ? "A refresher is a good idea before your next dive." : "Do a refresher before your next dive."}</p>
      </>}
      <div className="lines-list">
        {last && <Line id="going" icon="day" name="Going diving on" value={going ? spellDate(going) : ""} open={asking ? "going" : ""} setOpen={(id) => setAsking(Boolean(id))}><input type="date" aria-label="Date you go diving" value={going} min={today()} onChange={(event) => pick(event.target.value)} /></Line>}
        {then && <p className="answer" data-level={then.level}>{then.count} {then.unit} by then. {then.level === "fresh" ? "You can go without a refresher." : then.level === "rusty" ? "A refresher is a good idea." : "Do a refresher first."}</p>}
        <Line id="again" icon="again" name="Refreshers" value={again.length ? `${again.length}${again[0].date ? `, last ${spellDate(again[0].date)}` : ""}` : "none yet"} open={listed ? "again" : ""} setOpen={(id) => setListed(Boolean(id))}>
          {again.map((one) => <button type="button" className="option" key={one.key} onClick={() => show(one)}><span><b>{one.name}</b><small>{[one.date && spellDate(one.date), one.gap && `back after ${one.gap}`].filter(Boolean).join(" · ") || "No date yet"}</small></span></button>)}
          <button type="button" className="option" onClick={add}><Icon name="plus" size={18} />Add a refresher</button>
        </Line>
      </div>
    </section>
  );
}

export function Training({ log, open, openGroup, newCourse }: { log: Log; open: (dive: Dive) => void; openGroup: (id: string) => void; newCourse: (course: string) => void }) {
  const [line, setLine] = useState("");
  const [adding, setAdding] = useState<"" | "course" | "refresher">("");
  const agency = agencyNow(), other = agency === "padi" ? "ssi" : "padi";
  const groups = log.groups.filter((group) => !group.example || log.examples);
  const stops = stopsOf(log.dives, groups, agency), elsewhere = stopsOf(log.dives, groups, other).filter((one) => one.group);
  const again = refreshersOf(log.dives, groups), name = refresherNow().name;
  const { next, later } = aheadOf(stops, elsewhere, log.dives.length, agency), deepest = mayGo([...stops, ...elsewhere]);
  const number = log.profile.numbers?.[agency] || "";
  const words = (stop: Stop) => [
    [stop.date && spellDate(stop.date), stop.group && stop.dives.length > 0 && dived(stop.dives.length)].filter(Boolean).join(" · ") || "Not dived yet",
    stop.course.modules && !stop.group?.passed ? `${Math.min(stop.modules.length, stop.course.modules)} of ${stop.course.modules} modules` : stop.group ? [stop.group.school, stop.group.area].filter(Boolean).join(", ") : titleOf(stop.dives[0]),
  ].filter(Boolean);
  const start = (id: string) => { setAdding(""); newCourse(id); };
  return <>
    <div className="training">
      <svg className="waves" viewBox="0 0 384 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 7q24-8 48 0t48 0 48 0 48 0 48 0 48 0 48 0 48 0" /></svg>
      <h2 className="whose">{names[agency]}{deepest > 0 && <small>you can go to <b>{deepest} m</b></small>}</h2>
      {elsewhere.length > 0 && <p className="may">You also have {elsewhere.length} {elsewhere.length === 1 ? "course" : "courses"} with {names[other]}. {elsewhere.length === 1 ? "It has its" : "They have their"} own line: switch in Settings, Profile.</p>}
      <ol>
        {stops.map((stop) => (
          <li key={stop.key} data-done={stop.done || undefined} data-small={!stop.group || undefined}>
            <button type="button" onClick={() => (stop.group ? openGroup(stop.group.id) : open(stop.dives[0]))}>
              <i><Icon name={stop.course.icon} size={stop.group ? 24 : 19} /></i>
              <span><b>{stop.name}</b>{words(stop).map((line) => <small key={line}>{line}</small>)}</span>
              {stop.to ? <em>{stop.done ? `to ${stop.to} m` : "going on"}</em> : !stop.done && <em>going on</em>}
            </button>
          </li>
        ))}
        {next && <li className="next"><button type="button" onClick={() => start(next.course.id)}><i><Icon name="plus" size={22} /></i><span><small>Next, if you like</small><b>{next.course.name}</b><small>{next.why}</small></span></button></li>}
      </ol>
      <div className="lines-list">
        {later.length > 0 && <Line id="later" icon="dive" name="After that" value={`${later.length} more ${later.length === 1 ? "level" : "levels"}`} open={line} setOpen={setLine}>{later.map(({ course, why }) => <button type="button" className="option" key={course.id} onClick={() => start(course.id)}><Icon name={course.icon} size={20} /><span><b>{course.name}</b><small>{why}</small></span></button>)}</Line>}
        <Line id="number" icon="pen" name={`${names[agency]} diver number`} value={number} open={line} setOpen={setLine}><input aria-label="Diver number" value={number} maxLength={40} autoComplete="off" placeholder="On your card, if you like" onChange={(event) => log.setProfile({ ...log.profile, numbers: { ...log.profile.numbers, [agency]: event.target.value } })} /></Line>
      </div>
      <button type="button" className="plain wide" onClick={() => setAdding("course")}>Add a course</button>
      <Fresh log={log} again={again} show={(one) => (one.group ? openGroup(one.group.id) : open(one.dives[0]))} add={() => (log.dives.length ? setAdding("refresher") : newCourse("refresher"))} />
    </div>
    {adding === "course" && <Popup title="What did you do?" onClose={() => setAdding("")} className="courses">{coursesNow().map((one) => <button type="button" className="option" key={one.id} onClick={() => start(one.id)}><Icon name={one.icon} size={21} /><span><b>{one.name}</b><small>{one.about}</small></span></button>)}</Popup>}
    {adding === "refresher" && <Popup title={`${name}: was it on one of your dives?`} onClose={() => setAdding("")} className="courses">
      <button type="button" className="option" onClick={() => { setAdding(""); newCourse("refresher"); }}><Icon name="again" size={21} /><span><b>No, without a dive</b><small>In a pool, or online</small></span></button>
      {log.dives.slice(0, 30).map((dive) => <button type="button" className="option" key={dive.id} onClick={() => { setAdding(""); log.save({ ...dive, module: name }); }}><Icon name="wave" size={21} /><span><b>{titleOf(dive)}</b><small>{spellDate(dive.date)}</small></span></button>)}
    </Popup>}
  </>;
}
