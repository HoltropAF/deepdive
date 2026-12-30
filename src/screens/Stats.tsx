import { useState } from "react";
import { Foam } from "../components/Foam";
import { Curve, Threatened } from "../components/MoreStats";
import { Air, Fold, QuietLines, Sea } from "../components/Numbers";
import type { Dive } from "../dives";
import { factsOf } from "../facts";
import { useDepth } from "../light";
import type { Log } from "../useLog";
import { knownAnimals } from "../wildlife";
import { useTabSwipe } from "../components/useTabSwipe";
import { Watch } from "../components/Watch";
import { Badges } from "./Badges";

// How many kinds of each family you met, of the ones the app knows.
const families: Array<[title: string, sorts: string[]]> = [["Fish", ["Fish"]], ["Sharks and rays", ["Shark", "Ray"]], ["Octopuses and shells", ["Mollusc"]], ["Sea slugs", ["Sea slug"]], ["Shrimps and crabs", ["Crustacean"]], ["Stars and urchins", ["Echinoderm"]], ["Turtles, dolphins, jellyfish", ["Reptile", "Mammal", "Jellyfish"]]];
function Families({ met }: { met: string[] }) {
  const names = new Set(met.map((name) => name.toLowerCase()));
  const groups = families.map(([title, sorts]) => { const all = knownAnimals.filter((name) => sorts.includes(factsOf(name)!.sort)); return { title, all, got: all.filter((name) => names.has(name.toLowerCase())).length }; });
  return (
    <Fold name="Your collection" value={`${groups.reduce((sum, one) => sum + one.got, 0)} of ${groups.reduce((sum, one) => sum + one.all.length, 0)}`}>
      <dl className="families">{groups.map(({ title, all, got }) => {
        return <div key={title}><dt>{title}</dt><dd>{got} of {all.length}</dd><i aria-hidden="true"><i style={{ width: `${(got / all.length) * 100}%` }} /></i></div>;
      })}</dl>
    </Fold>
  );
}

// Places and gear are in the Library.
// Every page fits on about one screen, and you swipe from one to the next.
const pages = ["Overall", "Under water", "Animals", "Badges"] as const;
export function Stats({ log, open }: { log: Log; open: (dive: Dive) => void }) {
  const [page, setPage] = useState<(typeof pages)[number]>("Overall");
  const { dives, animals } = log;
  const turn = (next: (typeof pages)[number]) => { setPage(next); window.scrollTo(0, 0); };
  useDepth(pages.indexOf(page), pages.length);
  const swipe = useTabSwipe((by) => { const next = pages[pages.indexOf(page) + by]; if (next) turn(next); });
  return (
    <section className="page stats" {...swipe}>
      <header className="head"><h1>Stats</h1></header>
      <div className="line-tabs" role="tablist" aria-label="Stats">{pages.map((name) => <button type="button" role="tab" key={name} aria-selected={page === name} onClick={() => turn(name)}>{name}</button>)}</div>
      {page === "Badges" ? <Badges log={log} open={open} /> : !dives.length ? <p className="empty">After your first dive there is something to count.</p>
      : page === "Overall" ? <><Watch log={log} /><QuietLines dives={dives} open={open} /></>
      : page === "Under water" ? (dives.some((dive) => dive.depth || dive.airOut) ? <><Sea dives={dives} open={open} /><Air dives={dives} open={open} /></> : <p className="empty">Fill in how deep you went, and your dives hang in the sea here.</p>)
      : animals.length ? <><Foam log={log} animals={animals} open={open} /><div className="lands"><Curve dives={dives} open={open} /><Threatened log={log} open={open} /><Families met={animals.map((one) => one.name)} /></div></> : <p className="empty">Add animals when you log a dive, and they float in here.</p>}
    </section>
  );
}
