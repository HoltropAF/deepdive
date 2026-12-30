// The stamps in Stats: one for every place, which shows the dives you made there, and one for every trip or course.
import { useState } from "react";
import { countBy, spellDate, titleOf, type Dive } from "../dives";
import { knownNames, plain, settle } from "../names";
import { Popup } from "./Popup";
import type { Log } from "../useLog";
import { PlaceStamp, Stamp } from "./Stamp";

// A place keeps its stamp, so shape and ink follow the order in which you first went. The dives come newest first.
export const stampsOf = (dives: Dive[]) => countBy([...dives].reverse(), (dive) => (dive.area ? settle(dive.area, knownNames(dives, [], "area")) : "")).map(([area, count], index) => ({ area, count, index }));

export function Places({ dives, open }: { dives: Dive[]; open: (dive: Dive) => void }) {
  const [chosen, setChosen] = useState("");
  const stamps = stampsOf(dives).sort((a, b) => b.count - a.count);
  if (!stamps.length) return null;
  return (
    <section className="chart-card">
      <h2>Your stamps</h2>
      <div className="places">{stamps.map(({ area, count, index }) => <button type="button" key={area} aria-label={`${area}, ${count} ${count === 1 ? "dive" : "dives"}`} onClick={() => setChosen(area)}><PlaceStamp area={area} count={count} index={index} /></button>)}</div>
      {chosen && <Popup title={chosen} onClose={() => setChosen("")}><div className="rows">{dives.filter((dive) => plain(dive.area) === plain(chosen)).map((dive) => <button type="button" className="row" key={dive.id} onClick={() => { setChosen(""); open(dive); }}><b>{titleOf(dive)}</b><em>{spellDate(dive.date)} ›</em></button>)}</div><button type="button" className="plain" onClick={() => setChosen("")}>Close</button></Popup>}
    </section>
  );
}

export function Trips({ log, openGroup }: { log: Log; openGroup: (id: string) => void }) {
  const trips = log.groups.map((group) => ({ group, dives: log.dives.filter((dive) => dive.group === group.id) })).filter(({ dives }) => dives.length).sort((a, b) => b.dives[0].date.localeCompare(a.dives[0].date));
  if (!trips.length) return null;
  return (
    <section className="chart-card">
      <h2>Your trips and courses</h2>
      <div className="places">{trips.map(({ group, dives }) => <button type="button" key={group.id} aria-label={group.name} onClick={() => openGroup(group.id)}><Stamp group={group} dives={dives} /></button>)}</div>
    </section>
  );
}
