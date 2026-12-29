// The logo under Settings, with a secret: tap it three times and it blows
// bubbles, three times more and it puffs up until its own bubble pops, in turn.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import bubble from "../assets/logo/bubble.svg?url";
import puffer from "../assets/logo/puffer.svg?url";
import { seasonNow } from "../seasons";
import { moves } from "../settings";
import { Hat } from "./Hat";

// Sideways drift, size, delay and whether the bubble is a heart, as on the snorkel in the header.
const bubbles: Array<[x: number, size: number, wait: number, heart?: true]> = [[-34, 9, 0], [22, 13, 90], [-8, 7, 190], [48, 8, 260], [-58, 12, 340], [8, 15, 430, true], [36, 7, 520], [-26, 14, 610, true], [62, 11, 700], [-46, 7, 780], [16, 9, 860], [-4, 13, 960, true]];

export function Puffer({ say, find, birthday }: { say: (text: string) => void; find: (secret: string) => void; birthday?: string }) {
  const [air, setAir] = useState(0);
  const [trick, setTrick] = useState<"bubbles" | "puff">("puff");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const tap = () => {
    if (air === 3) return;
    window.clearTimeout(timer.current);
    const next = air + 1;
    if (next === 3 && !moves()) { setAir(0); return say("Blub, blub, blub"); }
    setAir(next);
    if (next === 3) { setTrick(trick === "puff" ? "bubbles" : "puff"); if (trick !== "puff") find("pop"); }
    timer.current = window.setTimeout(() => setAir(0), next === 3 ? 2900 : 900);
  };
  return (
    <button type="button" className="puffer" data-air={air} data-trick={air === 3 ? trick : undefined} onClick={tap} aria-label="deepdive logo">
      <img className="around" src={bubble} alt="" draggable={false} /><img className="fish" src={puffer} alt="" draggable={false} /><Hat season={seasonNow(birthday)} className="on-logo" />
      {air === 3 && trick === "bubbles" && <span aria-hidden="true">{bubbles.map(([x, size, wait, heart]) => <i key={wait} className={heart ? "heart" : ""} style={{ "--x": `${x}px`, "--b": `${size}px`, animationDelay: `${wait}ms` } as CSSProperties}>{heart && "♥"}</i>)}</span>}
    </button>
  );
}
