// Everything you learned as one line going down: courses, modules and refreshers, and what could come next.
import { useState } from "react";
import { Icon } from "../components/Icon";
import { Popup } from "../components/Popup";
import { spellDate, titleOf, type Dive } from "../dives";
import { coursesNow, mayGo, nextOf, REFRESHER, stopsOf, type Stop } from "../training";
import type { Log } from "../useLog";

const dived = (many: number) => `${many} ${many === 1 ? "dive" : "dives"}`;
export function Training({ log, open, openGroup, newCourse }: { log: Log; open: (dive: Dive) => void; openGroup: (id: string) => void; newCourse: (course: string) => void }) {
  const [adding, setAdding] = useState<"" | "course" | "refresher">("");
  const stops = stopsOf(log.dives, log.groups.filter((group) => !group.example || log.examples));
  const next = nextOf(stops, log.dives.length), deepest = mayGo(stops);
  const words = (stop: Stop) => [
    [stop.date && spellDate(stop.date), stop.gap && `after ${stop.gap}`, stop.group && stop.dives.length > 0 && dived(stop.dives.length)].filter(Boolean).join(" · ") || "Not dived yet",
    stop.course.modules && !stop.group?.passed ? `${Math.min(stop.modules.length, stop.course.modules)} of ${stop.course.modules} modules` : stop.group ? [stop.group.school, stop.group.area].filter(Boolean).join(", ") : titleOf(stop.dives[0]),
  ].filter(Boolean);
  const start = (id: string) => { if (id === "refresher" && log.dives.length) return setAdding("refresher"); setAdding(""); newCourse(id); };
  return <>
    <div className="training">
      <svg className="waves" viewBox="0 0 384 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 7q24-8 48 0t48 0 48 0 48 0 48 0 48 0 48 0 48 0" /></svg>
      {stops.length > 0 && <p className="may">{deepest > 0 ? <>With what you have, you can go to <b>{deepest} m</b></> : "Your first steps under water"}</p>}
      <ol>
        {stops.map((stop) => (
          <li key={stop.key} data-done={stop.done || undefined} data-small={!stop.group || stop.course.id === "refresher" || undefined}>
            <button type="button" onClick={() => (stop.group ? openGroup(stop.group.id) : open(stop.dives[0]))}>
              <i><Icon name={stop.course.icon} size={stop.group && stop.course.id !== "refresher" ? 24 : 19} /></i>
              <span><b>{stop.name}</b>{words(stop).map((line) => <small key={line}>{line}</small>)}</span>
              {stop.to && stop.course.id !== "refresher" ? <em>{stop.done ? `to ${stop.to} m` : "going on"}</em> : !stop.done && <em>going on</em>}
            </button>
          </li>
        ))}
        {next && <li className="next"><button type="button" onClick={() => start(next.course.id)}><i><Icon name="plus" size={22} /></i><span><small>Next, if you like</small><b>{next.course.name}</b><small>{next.why}</small></span></button></li>}
      </ol>
      <button type="button" className="plain wide" onClick={() => setAdding("course")}>Add a course or refresher</button>
    </div>
    {adding === "course" && <Popup title="What did you do?" onClose={() => setAdding("")} className="courses">{coursesNow().map((one) => <button type="button" className="option" key={one.id} onClick={() => start(one.id)}><Icon name={one.icon} size={21} /><span><b>{one.name}</b><small>{one.about}</small></span></button>)}</Popup>}
    {adding === "refresher" && <Popup title="Was it on one of your dives?" onClose={() => setAdding("")} className="courses">
      <button type="button" className="option" onClick={() => { setAdding(""); newCourse("refresher"); }}><Icon name="again" size={21} /><span><b>No, without a dive</b><small>In a pool, or online</small></span></button>
      {log.dives.slice(0, 30).map((dive) => <button type="button" className="option" key={dive.id} onClick={() => { setAdding(""); log.save({ ...dive, module: REFRESHER }); }}><Icon name="wave" size={21} /><span><b>{titleOf(dive)}</b><small>{spellDate(dive.date)}</small></span></button>)}
    </Popup>}
  </>;
}
