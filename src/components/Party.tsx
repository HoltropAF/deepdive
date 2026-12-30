// A small party over the page: a new animal swims in and gets its stamp, and then the level or the badge you earned.
// You can tap right through it, and it leaves by itself.
import { useEffect, useState } from "react";
import type { Party as Guest } from "../useLog";
import { Animal } from "./Bits";
import { Mark } from "./Mark";

const FIRST = 3300, PRIZE = 2700;
export function Party({ party, done }: { party: Guest; done: () => void }) {
  const [prize, setPrize] = useState(!party.animals.length);
  useEffect(() => {
    const timer = window.setTimeout(() => { if (!prize && party.prize) setPrize(true); else done(); }, prize ? PRIZE : FIRST);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line
  }, [prize]);
  const shown = party.animals.slice(0, 3);
  const more = party.animals.length - shown.length;
  return (
    <div className="party" role="status" key={String(prize)}>
      <div className="confetti" aria-hidden="true">{Array.from({ length: 14 }, (_, one) => <i key={one} style={{ "--x": `${(one * 37) % 100}%`, "--b": `${8 + ((one * 7) % 15)}px`, animationDelay: `${((one * 5) % 12) * 0.09}s` } as React.CSSProperties} />)}</div>
      {prize && party.prize ? <div className="prize"><span><Mark of={party.prize.mark} /></span><small>{party.prize.text}</small><b>{party.prize.title}</b></div>
        : <div className="newcomers" data-many={shown.length}><div>{shown.map((name, index) => <span key={name} style={{ "--late": `${index * 0.28}s` } as React.CSSProperties}><Animal name={name} /><i>MET</i></span>)}</div><small>{party.animals.length === 1 ? (party.hoped ? "The one you hoped for" : "First time you met") : `${party.animals.length} new animals${party.hoped ? `, ${party.hoped} you hoped for` : ""}`}</small><b>{shown.join(", ")}{more > 0 && ` and ${more} more`}</b></div>}
    </div>
  );
}
