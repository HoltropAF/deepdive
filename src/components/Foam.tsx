// The animals you met most, in bubbles: the more dives, the bigger the bubble.
import { useState } from "react";
import { favourites, rise, WIDE } from "../bubbles";
import { times, type Dive, type Met } from "../dives";
import type { Log } from "../useLog";
import { pictureOf } from "../wildlife";
import { AnimalCard } from "./AnimalCard";

export function Foam({ log, animals, open }: { log: Log; animals: Met[]; open: (dive: Dive) => void }) {
  const [chosen, setChosen] = useState("");
  const list = favourites(animals);
  const { high, bubbles } = rise(list.map(times));
  // Everything is a part of the width, so it fits on every phone.
  const part = (size: number) => `${((size / WIDE) * 100).toFixed(2)}cqw`;
  return (
    <section className="chart-card">
      <h2>Who you met most</h2>
      <div className="foam"><div style={{ height: part(high) }}>
        {list.map((one, index) => {
          const { name } = one;
          const many = times(one);
          const { x, y, r } = bubbles[index];
          // A short name stays on one line, a long one may break.
          const longest = name.length < 13 ? name.length : Math.max(...name.split(/[ -]/).map((word) => word.length));
          return (
            <button type="button" key={name} onClick={() => setChosen(name)} aria-label={`${name}, ${many} ${many === 1 ? "dive" : "dives"}`} style={{ left: part(x - r), top: part(y - r), width: part(r * 2), height: part(r * 2), fontSize: part(Math.min(14, (r * 1.72) / (longest * 0.58))), animationDelay: `${index * -1.3}s` }}>
              {pictureOf(name) ? <img src={pictureOf(name)} alt="" /> : <i>{name[0]?.toUpperCase()}</i>}
              <b style={{ whiteSpace: name.length < 13 ? "nowrap" : undefined }}>{name}</b><small style={{ fontSize: part(r > 50 ? 13 : 11.5) }}>{many} {many === 1 ? "dive" : "dives"}</small>
            </button>
          );
        })}
      </div></div>
      {chosen && <AnimalCard name={chosen} log={log} close={() => setChosen("")} open={open} />}
    </section>
  );
}
