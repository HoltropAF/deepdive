// What you learned as one line going down, with on top how fresh you still are. Only the main thing is on the page: what a
// course asks, the levels after it, your next dive and your refreshers open when you tap.
import { useState } from "react";
import { Icon } from "../components/Icon";
import { Line } from "../components/Lines";
import { Popup } from "../components/Popup";
import { spellDate, titleOf, today, type Dive } from "../dives";
import { agenciesNow, aheadOf, coursesNow, FRESH, freshness, mayGo, monthsLater, names, refresherNow, refreshersOf, stopsOf, type Agency, type Stop } from "../training";
import { ahead } from "../trip";
import type { Log } from "../useLog";
import { ToShow } from "./BeforeYouGo";

const dived = (many: number) => `${many} ${many === 1 ? "dive" : "dives"}`;
const advice = { fresh: "Still fresh", rusty: "A refresher is a good idea", long: "Time for a refresher" };
const Gauge = ({ months, marks }: { months: number; marks?: boolean }) => <span className="gauge" aria-hidden="true"><i style={{ left: `${Math.min(100, (months / 18) * 100)}%` }} />{marks && <><small style={{ left: `${(FRESH.good / 18) * 100}%` }}>6 months</small><small style={{ left: `${(FRESH.long / 18) * 100}%` }}>a year</small></>}</span>;
// How long ago it was, and what that means for the day you go diving again.
function Fresh({ last, dive, again, going, plan, show, add, close }: { last: string; going: string; plan: () => void; dive?: string; again: Stop[]; show: (one: Stop) => void; add: () => void; close: () => void }) {
  const [line, setLine] = useState("");
  const now = freshness(last, today()), then = going ? freshness(last, going) : undefined;
  return (
    <Popup title="Keeping it fresh" onClose={close} className="fresh">
      <p className="count"><b>{now.count}</b><span>{now.unit} since your last {last === dive ? "dive" : "refresher"}<small>{spellDate(last)}</small></span></p>
      <Gauge months={now.months} marks />
      <p>{now.level === "fresh" ? <>Still fresh. From <b>{spellDate(monthsLater(last, FRESH.good))}</b> on, a refresher is a good idea.</> : now.level === "rusty" ? "A refresher is a good idea before your next dive." : "Do a refresher before your next dive."}</p>
      <div className="lines-list">
        <div className="line" data-line="going"><button type="button" onClick={plan}><Icon name="day" size={21} /><span>Going diving on</span><b className={going ? "" : "none"}>{going ? spellDate(going) : "add"}</b><i aria-hidden="true" /></button></div>
        {then && <p className="answer">{then.count} {then.unit} by then. {then.level === "fresh" ? "You can go without a refresher." : then.level === "rusty" ? "A refresher is a good idea." : "Do a refresher first."}</p>}
        <Line id="again" icon="again" name="Refreshers" value={again.length ? `${again.length}${again[0].date ? `, last ${spellDate(again[0].date)}` : ""}` : "none yet"} open={line} setOpen={setLine}>
          {again.map((one) => <button type="button" className="option" key={one.key} onClick={() => show(one)}><span><b>{one.name}</b><small>{[one.date && spellDate(one.date), one.gap && `back after ${one.gap}`].filter(Boolean).join(" · ") || "No date yet"}</small></span></button>)}
          <button type="button" className="option" onClick={add}><Icon name="plus" size={18} />Add a refresher</button>
        </Line>
      </div>
      <button type="button" className="plain" onClick={close}>Close</button>
    </Popup>
  );
}

export function Training({ log, open, openGroup, newCourse, plan }: { log: Log; open: (dive: Dive) => void; openGroup: (id: string) => void; newCourse: (course: string, agency?: Agency) => void; plan: (id?: string) => void }) {
  const [adding, setAdding] = useState<"" | "card" | "fresh" | "ahead" | "course" | "refresher">("");
  const agencies = agenciesNow();
  // Whose next course you are choosing.
  const [whose, setWhose] = useState<Agency>(agencies[0]);
  const groups = log.groups.filter((group) => !group.example || log.examples);
  // Each its own line. A module both of them have, and that stands on a loose dive, is on the first line only.
  const paths = agencies.map((agency, index) => {
    const own = stopsOf(log.dives, groups, agency), elsewhere = stopsOf(log.dives, groups, agency === "padi" ? "ssi" : "padi").filter((one) => one.group);
    const stops = index ? own.filter((one) => one.group || !stopsOf(log.dives, groups, agencies[0]).some((other) => other.key === one.key)) : own;
    return { agency, stops, deepest: mayGo(agencies.length > 1 ? stops : [...stops, ...elsewhere]), ...aheadOf(own, elsewhere, log.dives.length, agency) };
  });
  const again = refreshersOf(log.dives, groups), name = refresherNow().name;
  const trip = ahead(log.profile.trips, today()).find((one) => one.date > today());
  const { next, later } = paths.find((one) => one.agency === whose) || paths[0];
  const dive = log.dives.map((one) => one.date).sort().at(-1), last = [dive, again[0]?.date].filter((one): one is string => Boolean(one)).sort().at(-1), now = last ? freshness(last, today()) : undefined;
  // One line each. A course that is going on says how far you are.
  const words = (stop: Stop) => (stop.course.modules && !stop.done ? `${stop.modules.length} of ${stop.course.modules} modules` : [stop.date && spellDate(stop.date), stop.group && stop.dives.length > 0 && dived(stop.dives.length)].filter(Boolean).join(" · ") || "Not dived yet");
  const start = (id: string) => { setAdding(""); newCourse(id, whose); };
  return <>
    <div className="training">
      <svg className="waves" viewBox="0 0 384 14" preserveAspectRatio="none" aria-hidden="true"><path d="M0 7q24-8 48 0t48 0 48 0 48 0 48 0 48 0 48 0 48 0" /></svg>
      {now && <button type="button" className="fresh-card" onClick={() => setAdding("fresh")}><b>{now.count}</b><span>{now.unit} since your last {last === dive ? "dive" : "refresher"}<small>{advice[now.level]}</small></span><em aria-hidden="true">›</em><Gauge months={now.months} /></button>}
      <div className="paths">{paths.map(({ agency, stops, deepest, next }, index) => <section key={agency} aria-label={names[agency]}>
        <h2 className="whose">{names[agency]}{deepest > 0 && <small>you can go to <b>{deepest} m</b></small>}{index === 0 && <button type="button" aria-label="Your card to show" onClick={() => setAdding("card")}><Icon name="card" size={22} /></button>}</h2>
        <ol>
          {stops.map((stop) => (
            <li key={stop.key} data-done={stop.done || undefined} data-small={!stop.group || undefined}>
              <button type="button" onClick={() => (stop.group ? openGroup(stop.group.id) : open(stop.dives[0]))}>
                <i><Icon name={stop.course.icon} size={stop.group ? 24 : 19} /></i>
                <span><b>{stop.name}</b><small>{words(stop)}</small></span>
                {!stop.done && <em>going on</em>}
              </button>
            </li>
          ))}
          <li className="next"><button type="button" onClick={() => { setWhose(agency); setAdding("ahead"); }}><i><Icon name="plus" size={22} /></i><span>{next ? <><small>Next, if you like</small><b>{next.course.name}</b></> : <b>Add a course</b>}</span></button></li>
        </ol>
      </section>)}</div>
    </div>
    {adding === "fresh" && last && <Fresh last={last} dive={dive} again={again} going={trip?.date || ""} plan={() => { setAdding(""); plan(trip?.id); }} close={() => setAdding("")} show={(one) => { setAdding(""); if (one.group) openGroup(one.group.id); else open(one.dives[0]); }} add={() => (log.dives.length ? setAdding("refresher") : start("refresher"))} />}
    {adding === "card" && <ToShow log={log} close={() => setAdding("")} />}
    {adding === "ahead" && <Popup title={agencies.length > 1 ? `What comes next with ${names[whose]}` : "What comes next"} onClose={() => setAdding("")} className="courses">
      {[...(next ? [next] : []), ...later].map(({ course, why }) => <button type="button" className="option" key={course.id} onClick={() => start(course.id)}><Icon name={course.icon} size={21} /><span><b>{course.name}</b><small>{why}</small></span></button>)}
      <button type="button" className="option" onClick={() => setAdding("course")}><Icon name="plus" size={21} /><span><b>Another course</b><small>A specialty, a try dive, or one you did before</small></span></button>
      {!last && <button type="button" className="option" onClick={() => start("refresher")}><Icon name="again" size={21} /><span><b>{name}</b><small>A refresher</small></span></button>}
    </Popup>}
    {adding === "course" && <Popup title="What did you do?" onClose={() => setAdding("")} className="courses">{coursesNow(whose).map((one) => <button type="button" className="option" key={one.id} onClick={() => start(one.id)}><Icon name={one.icon} size={21} /><span><b>{one.name}</b><small>{one.about}</small></span></button>)}</Popup>}
    {adding === "refresher" && <Popup title={`${name}: was it on one of your dives?`} onClose={() => setAdding("")} className="courses">
      <button type="button" className="option" onClick={() => { setAdding(""); newCourse("refresher"); }}><Icon name="again" size={21} /><span><b>No, without a dive</b><small>In a pool, or online</small></span></button>
      {log.dives.slice(0, 30).map((dive) => <button type="button" className="option" key={dive.id} onClick={() => { setAdding(""); log.save({ ...dive, module: name }); }}><Icon name="wave" size={21} /><span><b>{titleOf(dive)}</b><small>{spellDate(dive.date)}</small></span></button>)}
    </Popup>}
  </>;
}
