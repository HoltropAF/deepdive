import { useState } from "react";
import { Foam } from "../components/Foam";
import { Curve, Records, Tanks, Threatened } from "../components/MoreStats";
import { WorldMap } from "../components/WorldMap";
import { Places, Trips } from "../components/Places";
import { countBy, spellDate, titleOf, type Dive } from "../dives";
import { factsOf } from "../facts";
import type { Log } from "../useLog";
import { knownAnimals } from "../wildlife";
import { Watch } from "../components/Watch";
import { Rack } from "../components/Rack";
import { Badges } from "./Badges";
import { lookOf } from "./words";

// The last dives, each hanging down from the surface as far as it went.
function Depths({ dives, open }: { dives: Dive[]; open: (dive: Dive) => void }) {
  const list = dives.filter((dive) => dive.depth).slice(0, 12).reverse();
  const [chosen, setChosen] = useState("");
  if (!list.length) return null;
  const deep = dives.flatMap((one) => one.depth ?? []);
  const average = Math.round((deep.reduce((a, b) => a + b, 0) / deep.length) * 10) / 10;
  const deepest = list.reduce((a, b) => (b.depth! > a.depth! ? b : a));
  const dive = list.find((one) => one.id === chosen) || deepest;
  const step = deepest.depth! > 40 ? 20 : deepest.depth! > 16 ? 10 : 5;
  const floor = Math.ceil(deepest.depth! / step) * step;
  const lines = Array.from({ length: floor / step + 1 }, (_, index) => index * step);
  return (
    <section className="chart-card">
      <h2>How deep you went</h2>
      <p className="sub">{list.length === 1 ? "Your dive" : `Your last ${list.length} dives, the newest on the right. On average ${average} m.`}</p>
      <div className="depths">
        <div className="depth-lines" aria-hidden="true">{lines.map((line) => <span key={line} style={{ top: `${(line / floor) * 100}%` }}>{line} m</span>)}</div>
        <div className="depth-bars">{list.map((one) => (
          <button type="button" key={one.id} aria-pressed={one.id === dive.id} aria-label={`${titleOf(one)}, ${spellDate(one.date)}: ${one.depth} metres`} onClick={() => setChosen(one.id)} onPointerEnter={(event) => event.pointerType === "mouse" && setChosen(one.id)}><i style={{ height: `${(one.depth! / floor) * 100}%` }} /></button>
        ))}</div>
      </div>
      <button type="button" className="row" onClick={() => open(dive)}><b>{titleOf(dive)}<small>{spellDate(dive.date)}{dive === deepest ? " · the deepest" : ""}</small></b><em>{dive.depth} m ›</em></button>
    </section>
  );
}

function Bars({ title, rows }: { title: string; rows: Array<[string, number]> }) {
  const most = Math.max(...rows.map(([, count]) => count));
  return (
    <section className="chart-card">
      <h2>{title}</h2>
      <dl className="bars">{rows.map(([name, count]) => <div key={name}><dt>{name}</dt><dd><i style={{ width: `${(count / most) * 100}%` }} /><span>{count}</span></dd></div>)}</dl>
    </section>
  );
}

// How many kinds of each family you met, of the ones the app knows.
const families: Array<[title: string, sorts: string[]]> = [["Fish", ["Fish"]], ["Sharks and rays", ["Shark", "Ray"]], ["Octopuses and shells", ["Mollusc"]], ["Sea slugs", ["Sea slug"]], ["Shrimps and crabs", ["Crustacean"]], ["Stars and urchins", ["Echinoderm"]], ["Turtles, dolphins, jellyfish", ["Reptile", "Mammal", "Jellyfish"]]];
function Families({ met }: { met: string[] }) {
  const names = new Set(met.map((name) => name.toLowerCase()));
  return (
    <section className="chart-card">
      <h2>Your collection</h2>
      <dl className="families">{families.map(([title, sorts]) => {
        const all = knownAnimals.filter((name) => sorts.includes(factsOf(name)!.sort));
        const got = all.filter((name) => names.has(name.toLowerCase())).length;
        return <div key={title}><dt>{title}</dt><dd>{got} of {all.length}</dd><i aria-hidden="true"><i style={{ width: `${(got / all.length) * 100}%` }} /></i></div>;
      })}</dl>
    </section>
  );
}

const pages = ["Diving", "Places", "Animals", "Gear", "Badges"] as const;
export function Stats({ log, open, openGroup }: { log: Log; open: (dive: Dive) => void; openGroup: (id: string) => void }) {
  const [page, setPage] = useState<(typeof pages)[number]>("Diving");
  const { dives, animals } = log;
  const years = countBy(dives, (dive) => dive.date.slice(0, 4));
  const starts = countBy(dives, (dive) => lookOf("entry", dive.entry)?.label || "").sort((a, b) => b[1] - a[1]);
  const geared = starts.length > 0 || dives.some((dive) => dive.suit || dive.tank || dive.weight) || dives.filter((dive) => dive.airIn && dive.airOut).length > 1;
  const placed = dives.some((dive) => dive.area || log.groups.some((group) => group.id === dive.group));
  return (
    <section className="page">
      <header className="head"><h1>Stats</h1></header>
      <div className="line-tabs" role="tablist" aria-label="Stats">{pages.map((name) => <button type="button" role="tab" key={name} aria-selected={page === name} onClick={() => setPage(name)}>{name}</button>)}</div>
      {page === "Badges" ? <Badges log={log} open={open} /> : !dives.length ? <p className="empty">After your first dive there is something to count.</p>
      : page === "Diving" ? <><Watch log={log} /><Depths dives={dives} open={open} /><Records dives={dives} open={open} />{years.length > 1 && <Bars title="Dives a year" rows={years} />}</>
      : page === "Gear" ? (geared ? <><Tanks dives={dives} open={open} />{starts.length > 0 && <Bars title="How you went in" rows={starts} />}<Rack dives={dives} /></> : <p className="empty">Fill in your suit, tank or air when you log a dive, and your gear hangs here.</p>)
      : page === "Places" ? (placed ? <><WorldMap log={log} open={open} /><Places dives={dives} open={open} /><Trips log={log} openGroup={openGroup} /></> : <p className="empty">Fill in the area when you log a dive, and its stamp comes here.</p>)
      : animals.length ? <><Foam log={log} animals={animals} open={open} /><Curve dives={dives} open={open} /><Threatened log={log} open={open} /><Families met={animals.map((one) => one.name)} /></> : <p className="empty">Add animals when you log a dive, and they float in here.</p>}
    </section>
  );
}
