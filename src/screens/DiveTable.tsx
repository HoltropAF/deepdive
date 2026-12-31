// Every dive in one numbered table, with its filters behind one button. Tap a column to sort on it, tap it again to turn it round.
import { byDate, spellDate, titleOf, type Dive } from "../dives";
import type { Log } from "../useLog";
import { lookOf, nameInGroup } from "./words";

export type Sort = { by: "date" | "depth" | "minutes"; up: boolean };
export const columns: Array<[by: Sort["by"], name: string, down: string, up: string]> = [["date", "Dive", "newest first", "oldest first"], ["depth", "Depth", "deepest first", "shallowest first"], ["minutes", "Time", "longest first", "shortest first"]];

// Dives without the number that is asked for always come last.
export function sorted(dives: Dive[], { by, up }: Sort) {
  const newest = [...dives].sort(byDate).reverse();
  if (by === "date") return up ? newest.reverse() : newest;
  return newest.sort((a, b) => (a[by] === undefined || b[by] === undefined ? Number(a[by] === undefined) - Number(b[by] === undefined) : (b[by] - a[by]) * (up ? -1 : 1)));
}

// A dive without a place of its own is called after its course: "Course dive 2".
export function nameOf(log: Log, dive: Dive) {
  const group = log.groups.find((one) => one.id === dive.group);
  return group ? nameInGroup(dive, group, log.dives.filter((one) => one.group === group.id).reverse().findIndex((one) => one.id === dive.id)) : titleOf(dive);
}

// One choice of every kind at a time: at night, with a guide or without, and where you went in.
export const kinds = ["night", "led", "entry"] as const;
const shortNames: Record<string, string> = { night: "night", guide: "with a guide", own: "no guide" };
export type Picked = Partial<Record<(typeof kinds)[number], string>>;
export const valueOf = (dive: Dive, kind: (typeof kinds)[number]) => (kind === "night" ? (dive.night ? "night" : "") : dive[kind]);
export const nameOfChoice = (value: string) => { const name = shortNames[value] || lookOf("entry", value)?.label || value; return name[0].toUpperCase() + name.slice(1); };
export const passes = (dive: Dive, picked: Picked) => kinds.every((kind) => !picked[kind] || valueOf(dive, kind) === picked[kind]);

export function DiveTable({ log, dives, sort, setSort, open }: { log: Log; dives: Dive[]; sort: Sort; setSort: (sort: Sort) => void; open: (dive: Dive) => void }) {
  const most = sort.by === "date" ? 0 : Math.max(...dives.map((dive) => dive[sort.by as "depth" | "minutes"] || 0));
  return (
    <div className="dive-table">
      <div className="heads" role="group" aria-label="Sort the dives">{columns.map(([by, name, down, up]) => {
        const on = sort.by === by;
        const next = on ? !sort.up : false;
        return <button type="button" key={by} aria-pressed={on} aria-label={`${name}${on ? `, now ${sort.up ? up : down}` : ""}. Tap for ${next ? up : down}`} onClick={() => setSort({ by, up: next })}>{name}<i aria-hidden="true">{on ? (sort.up ? "↑" : "↓") : "↕"}</i></button>;
      })}</div>
      {sorted(dives, sort).map((dive) => (
        <button type="button" className="dive-row" key={dive.id} onClick={() => open(dive)}>
          <i>{log.numbers.get(dive.id)}</i>
          <b>{nameOf(log, dive)}<small>{spellDate(dive.date)}</small></b>
          <em className={sort.by === "depth" ? "on" : ""}>{dive.depth === undefined ? "–" : `${dive.depth} m`}</em>
          <em className={sort.by === "minutes" ? "on" : ""}>{dive.minutes === undefined ? "–" : `${dive.minutes} min`}</em>
          {most > 0 && <span style={{ width: `${((dive[sort.by as "depth" | "minutes"] || 0) / most) * 100}%` }} />}
        </button>
      ))}
    </div>
  );
}
