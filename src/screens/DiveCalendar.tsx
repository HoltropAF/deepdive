// A year of diving: twelve months with a bubble on every day you dived, and the dives of the month you tap.
import { useState } from "react";
import { byDate, spellDate, type Dive } from "../dives";
import type { Log } from "../useLog";
import { nameOf } from "./DiveTable";

const monthName = (month: number, style: "short" | "long") => new Date(2026, month, 1).toLocaleDateString("en-GB", { month: style });
// How many days there are, and how many empty places come before the first. The week starts on Monday.
export const shapeOf = (year: number, month: number) => ({ days: new Date(year, month + 1, 0).getDate(), before: (new Date(year, month, 1).getDay() + 6) % 7 });
const many = (count: number) => `${count} ${count === 1 ? "dive" : "dives"}`;

export function DiveCalendar({ log, dives, open }: { log: Log; dives: Dive[]; open: (dive: Dive) => void }) {
  const years = [...new Set(dives.map((dive) => dive.date.slice(0, 4)))].sort();
  const [wantedYear, setYear] = useState("");
  const [wantedMonth, setMonth] = useState("");
  const at = years.includes(wantedYear) ? years.indexOf(wantedYear) : years.length - 1;
  const year = years[at];
  const those = dives.filter((dive) => dive.date.startsWith(year)).sort(byDate);
  // The month you tapped, or else the last one you dived in.
  const month = those.some((dive) => dive.date.startsWith(wantedMonth || "-")) ? wantedMonth : those[those.length - 1].date.slice(0, 7);
  const list = those.filter((dive) => dive.date.startsWith(month));
  const days = new Set(those.map((dive) => dive.date)).size;
  return <>
    <div className="year-pick">
      <button type="button" disabled={at === 0} aria-label="The year before" onClick={() => setYear(years[at - 1])}>‹</button>
      <h2>{year}<small>{many(those.length)} on {days} {days === 1 ? "day" : "days"}</small></h2>
      <button type="button" disabled={at === years.length - 1} aria-label="The year after" onClick={() => setYear(years[at + 1])}>›</button>
    </div>
    <div className="months">{Array.from({ length: 12 }, (_, index) => {
      const key = `${year}-${String(index + 1).padStart(2, "0")}`;
      const mine = those.filter((dive) => dive.date.startsWith(key));
      const shape = shapeOf(Number(year), index);
      return (
        <button type="button" key={key} aria-pressed={key === month} disabled={!mine.length} aria-label={`${monthName(index, "long")}, ${mine.length ? many(mine.length) : "no dives"}`} onClick={() => setMonth(key)}>
          <b>{monthName(index, "short")}</b>
          <span aria-hidden="true">{Array.from({ length: shape.days }, (_, day) => {
            const count = mine.filter((dive) => Number(dive.date.slice(8)) === day + 1).length;
            return <i key={day} style={day ? undefined : { gridColumnStart: shape.before + 1 }} className={count > 1 ? "dived more" : count ? "dived" : ""} />;
          })}</span>
        </button>
      );
    })}</div>
    <h2 className="year">{monthName(Number(month.slice(5)) - 1, "long")}<small>{many(list.length)}</small></h2>
    <div className="card-rows">{list.map((dive) => <button type="button" className="in-group" key={dive.id} onClick={() => open(dive)}><i>{log.numbers.get(dive.id)}</i><b>{nameOf(log, dive)}<small>{spellDate(dive.date)}</small></b><em>{dive.depth !== undefined && `${dive.depth} m`}<small>{dive.minutes !== undefined && `${dive.minutes} min`}</small></em></button>)}</div>
  </>;
}
