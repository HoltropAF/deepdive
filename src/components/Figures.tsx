// Two small drawings on the card of an animal: how big it is, and how deep it lives.
import type { Dive } from "../dives";
import type { Facts } from "../facts";
import { deepest, rangeOf, sizeOf } from "../measures";
import { isLight, pictureOf } from "../wildlife";

// A diver of about 1.8 metres, 160 wide.
const Diver = () => <g fill="#dff8ff"><circle cx="152" cy="21" r="8.5" /><path d="M147 15l12 1v7l-9 1z" className="mask" /><path d="M139 25C126 19 100 18 84 23L52 29 28 26 2 33 4 38 28 36 54 38 88 38C106 40 128 38 140 33Z" /><rect x="96" y="8" width="38" height="12" rx="6" opacity=".75" /><path d="M126 34C134 42 146 44 157 41L156 37C146 38 139 35 134 30Z" /></g>;
const DIVER = 180, WIDE = 160;
// How much of its picture the longest side of an animal fills, where that is far from all of it.
const fills: Record<string, number> = { Jellyfish: 0.8, "Blue-spotted ray": 0.68, Seahorse: 0.78, Bannerfish: 0.86, Stingray: 0.86, Octopus: 0.87 };

// And how high it is for its length, for the animals that are longer than a diver.
const heights: Record<string, number> = { "Moray eel": 0.91, "Eagle ray": 0.89, "Manta ray": 0.75, Dolphin: 0.62, "Whale shark": 0.56, Barracuda: 0.39 };

export function Size({ name, facts }: { name: string; facts: Facts }) {
  const cm = sizeOf(facts);
  const big = cm !== undefined && cm > DIVER;
  const high = heights[name] || 0.6;
  // A big animal fills the room below the diver, and the diver shrinks along with it.
  const long = big ? Math.min(150, 86 / high) : ((cm || 0) / DIVER) * WIDE;
  const side = long / (fills[name] || 0.94);
  const middle = big ? 110 - (long * high) / 2 : 80;
  return (
    <div className="figure">
      <b>{facts.size}</b>
      <svg viewBox="0 0 180 112" aria-hidden="true">
        <g transform={big ? `translate(6 3) scale(${((DIVER / cm) * long) / WIDE})` : "translate(10 4)"}><Diver /></g>
        {cm !== undefined && <>
          {long < 14 && <circle cx="90" cy="82" r="14" className="around" />}
          {long < 3 || isLight(name) ? <circle cx="90" cy="82" r="1.4" fill="#dff8ff" /> : <image href={pictureOf(name)} x={90 - side / 2} y={middle - side / 2} width={side} height={side} />}
        </>}
      </svg>
      <small>{cm === undefined ? "it depends on the kind" : "next to a diver"}</small>
    </div>
  );
}

export function Depth({ facts, dives }: { facts: Facts; dives: Dive[] }) {
  const range = rangeOf(facts.depth);
  const mine = dives.flatMap((dive) => dive.depth ?? []).slice(-6);
  const most = deepest(range, mine);
  const at = (metres: number) => 8 + (Math.min(metres, most) / most) * 96;
  const step = most <= 40 ? 10 : most <= 80 ? 20 : Math.ceil(most / 300) * 100;
  const lines = Array.from({ length: Math.floor(most / step) }, (_, index) => (index + 1) * step);
  return (
    <div className="figure">
      <b>{facts.depth}</b>
      <svg viewBox="0 0 180 112" aria-hidden="true">
        {/* Without numbers, a glow at the top that fades out */}
        <linearGradient id="fades" x2="0" y2="1"><stop stopColor="var(--glow)" stopOpacity=".5" /><stop offset="1" stopColor="var(--glow)" stopOpacity="0" /></linearGradient>
        <path d="M0 8q11-5 22 0t23 0 23 0 23 0 23 0 23 0 23 0 23 0" className="top" />
        {range ? <path d={`M50 ${at(range.from)}H172V${at(range.to)}H50Z`} fill="var(--glow)" opacity=".36" /> : <path d="M50 8H172V60H50Z" fill="url(#fades)" />}
        {lines.map((line) => <g key={line}><path d={`M46 ${at(line)}H180`} className="level" /><text x="0" y={at(line) + 4}>{line} m</text></g>)}
        {mine.map((depth, index) => <circle key={index} cx={111 + (index - (mine.length - 1) / 2) * 20} cy={at(depth)} r="5" className="mine" />)}
      </svg>
      <small>{mine.length > 0 ? <><i /> your dives</> : "where it lives"}</small>
    </div>
  );
}
