// Everything you learned as one line going down: courses with their modules, and what could come next. Below it is what
// keeps it fresh: how long ago your last dive was, and the refreshers you did.
import { useState } from "react";
import { Icon } from "../components/Icon";
import { Popup } from "../components/Popup";
import { spellDate, titleOf, today, type Dive } from "../dives";
import { coursesNow, gapBefore, isRusty, mayGo, nextOf, REFRESHER, refresherNow, refreshersOf, stopsOf, type Stop } from "../training";
import type { Log } from "../useLog";

const dived = (many: number) => `${many} ${many === 1 ? "dive" : "dives"}`;
export function Training({ log, open, openGroup, newCourse }: { log: Log; open: (dive: Dive) => void; openGroup: (id: string) => void; newCourse: (course: string) => void }) {
  const [adding, setAdding] = useState<"" | "course" | "refresher">("");
  const stops = stopsOf(log.dives, log.groups.filter((group) => !group.example || log.examples));
  const again = refreshersOf(log.dives, log.groups.filter((group) => !group.example || log.examples)), name = refresherNow().name;
  const last = log.dives.map((dive) => dive.date).sort().at(-1), since = last && gapBefore(log.dives, today());
  // A refresher counts as being back in the water.
  const rusty = isRusty([last, again[0]?.date].filter(Boolean).sort().at(-1), today());
  const next = nextOf(stops, log.dives.length), deepest = mayGo(stops);
  const words = (stop: Stop) => [
    [stop.date && spellDate(stop.date), stop.group && stop.dives.length > 0 && dived(stop.dives.length)].filter(Boolean).join(" · ") || "Not dived yet",
    stop.course.modules && !stop.group?.passed ? `${Math.min(stop.modules.length, stop.course.modules)} of ${stop.course.modules} modules` : stop.group ? [stop.group.school, stop.group.area].filter(Boolean).join(", ") : titleOf(stop.dives[0]),
  ].filter(Boolean);
  const start = (id: string) => { setAdding(""); newCourse(id); };
  return <>
    <div className="training">
      <svg className="waves" viewBox="0 0 384 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 7q24-8 48 0t48 0 48 0 48 0 48 0 48 0 48 0 48 0" /></svg>
      {stops.length > 0 && <p className="may">{deepest > 0 ? <>With what you have, you can go to <b>{deepest} m</b></> : "Your first steps under water"}</p>}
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
      <button type="button" className="plain wide" onClick={() => setAdding("course")}>Add a course</button>
      <section className="fresh">
        <h2>Keeping it fresh</h2>
        {last && <p>Your last dive was on <b>{spellDate(last)}</b>{since && `, ${since} ago`}.{rusty && " After half a year or longer, a refresher is a good way to get back into it."}</p>}
        {again.length > 0 && <div>{again.map((one) => <button type="button" key={one.key} onClick={() => (one.group ? openGroup(one.group.id) : open(one.dives[0]))}><Icon name="again" size={20} /><span><b>{one.name}</b><small>{[one.date && spellDate(one.date), one.gap && `back after ${one.gap}`].filter(Boolean).join(" · ") || "No date yet"}</small></span>›</button>)}</div>}
        <button type="button" className="plain wide" onClick={() => (log.dives.length ? setAdding("refresher") : newCourse("refresher"))}>Add a refresher</button>
      </section>
    </div>
    {adding === "course" && <Popup title="What did you do?" onClose={() => setAdding("")} className="courses">{coursesNow().map((one) => <button type="button" className="option" key={one.id} onClick={() => start(one.id)}><Icon name={one.icon} size={21} /><span><b>{one.name}</b><small>{one.about}</small></span></button>)}</Popup>}
    {adding === "refresher" && <Popup title={`${name}: was it on one of your dives?`} onClose={() => setAdding("")} className="courses">
      <button type="button" className="option" onClick={() => { setAdding(""); newCourse("refresher"); }}><Icon name="again" size={21} /><span><b>No, without a dive</b><small>In a pool, or online</small></span></button>
      {log.dives.slice(0, 30).map((dive) => <button type="button" className="option" key={dive.id} onClick={() => { setAdding(""); log.save({ ...dive, module: REFRESHER }); }}><Icon name="wave" size={21} /><span><b>{titleOf(dive)}</b><small>{spellDate(dive.date)}</small></span></button>)}
    </Popup>}
  </>;
}
