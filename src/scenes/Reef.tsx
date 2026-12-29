// The Wildlife tabs: one long reef to scroll down, with every animal roughly where it lives.
import { useId } from "react";
import { Hat } from "../components/Hat";
import { factsOf } from "../facts";
import { familyOf } from "../families";
import { kindOf } from "../kinds";
import type { Season } from "../seasons";
import { activeOf } from "../spots";
import { trickOf } from "../tricks";
import { isLight, pictureOf } from "../wildlife";
import { Layer, lilac, orange, pink, red, rose, rust, type Growth } from "./growth";
import { School } from "./water";

const open = ["Green turtle", "Manta ray", "Barracuda", "Eagle ray", "Jellyfish", "Dolphin", "Whale shark", "Squid", "Nautilus", "Spadefish", "Bannerfish"];
const sand = ["Flounder", "Garden eel", "Blue-spotted ray", "Stingray", "Sea cucumber", "Sea star", "Crab", "Ostracod"];
export const homes = { open, sand };
const lower = Object.fromEntries(Object.entries(homes).map(([zone, names]) => [zone, names.map((name) => name.toLowerCase())]));
export type Zone = "open" | "reef" | "sand";
// The ones you add yourself, by the words in their name.
const roams = /whale|hammerhead|thresher|oceanic|tiger shark|blue shark|bull shark|mako|manta|devil ray|mobula|eagle ray|dolphin|barracuda|tuna|sunfish|jelly|turtle/i;
const lies = /angel ?shark|stingray|\bray\b|flounder|garden eel|sea cucumber/i;
// Anything else lives between the corals.
export const guessZone = (name: string): Zone => isLight(name) || lower.sand.includes(name.toLowerCase()) ? "sand" : lower.open.includes(name.toLowerCase()) || roams.test(name) ? "open" : lies.test(name) ? "sand" : "reef";
export const zoneOf = (name: string): Zone => kindOf(name)?.zone || guessZone(name);

// A family has members: the ones that share this spot.
export type Swimmer = { name: string; dives: number; members?: string[] };
// Puts the animals of one family that live in the same part together, where the first of them was.
export function gather(list: Swimmer[]): Swimmer[] {
  const keyOf = ({ name }: Swimmer) => (familyOf(name) ? `${familyOf(name)} ${zoneOf(name)}` : "");
  return list.flatMap((one, index) => {
    const key = keyOf(one);
    const mates = key ? list.filter((other) => keyOf(other) === key) : [one];
    if (mates.length < 2) return [one];
    return list.findIndex((other) => keyOf(other) === key) === index ? [{ name: familyOf(one.name)!, dives: 0, members: mates.map((mate) => mate.name) }] : [];
  });
}
const ROW = 118, HEAD = 78;
// The open water gets more room: some above the animals, more between them, and some below before the reef starts.
const AIR = 62, WIDE = 142, BELOW = 96;
const across: Record<number, number[]> = { 1: [50], 2: [30, 70], 3: [18, 50, 82] };

// Where everything goes: three animals next to each other, a little up and down, and how high each part gets.
export function layOut(list: Swimmer[]) {
  let y = 34;
  const parts = (["open", "reef", "sand"] as const).map((zone) => {
    const own = list.filter((one) => zoneOf(one.members?.[0] || one.name) === zone);
    const top = y;
    const [air, step] = zone === "open" ? [AIR, WIDE] : [0, ROW];
    y += own.length ? HEAD + air + Math.ceil(own.length / 3) * step + (air && BELOW) : air ? 150 : 56;
    return { zone, top, animals: own.map((one, index) => {
      const row = Math.floor(index / 3);
      const spots = across[Math.min(3, own.length - row * 3)];
      return { ...one, x: spots[index % 3], y: top + 42 + air + row * step + [8, 28, 0][index % 3] };
    }) };
  });
  return { parts, high: y };
}

export const titles = { open: "In the open water", reef: "On the reef", sand: "On the sand" };
const hill: Growth[][] = [
  [[0.7, "table", rose, 0.8], [1.5, "fan", lilac, 0.9], [2.4, "coral", orange, 0.7], [3.2, "brain", lilac, 0.6], [4.5, "table", red, 0.6], [5.3, "coral", pink, 0.95], [6.2, "table", orange, 0.85]],
  [[0.6, "tubes", orange, 0.75], [1.5, "coral", pink, 0.9], [2.3, "table", red, 0.65], [3.3, "brain", rust, 0.6], [4.5, "coral", orange, 0.7], [5.4, "fan", lilac, 0.95], [6.2, "table", rose, 0.8]],
];
// Room for the menu below the last animals.
const FOOT = 150;

// At night the ones that are active then light up, and the ones that sleep fade.
const mood = (name: string) => ({ night: "awake", day: "asleep" })[activeOf(name)!] || "";

const Pumpkin = ({ x, y, k }: { x: number; y: number; k: number }) => <g transform={`translate(${x} ${y}) scale(${k})`}><ellipse cy="-15" rx="25" ry="18" fill="#c9652c" /><ellipse cx="-9" cy="-15" rx="12" ry="18" fill="#de7a3a" /><ellipse cx="9" cy="-15" rx="12" ry="18" fill="#de7a3a" /><ellipse cy="-15" rx="8" ry="18" fill="#e98d4e" /><path d="M-1 -32q0-8 7-10" stroke="#4d7a52" strokeWidth="5" strokeLinecap="round" fill="none" /><path className="grin" d="M-14 -18l5-7 5 7zM4 -18l5-7 5 7zM-15 -12q15 8 30 0q-4 11-15 11t-15-11z" fill="#ffd9b0" /></g>;

export function Reef({ list, unmet = false, night = false, apart = false, choose, family, playing = "", season = "", egg }: { list: Swimmer[]; unmet?: boolean; night?: boolean; apart?: boolean; choose: (name: string) => void; family: (name: string, zone: Zone) => void; playing?: string; season?: Season | ""; egg?: () => void }) {
  const id = useId();
  const { parts, high } = layOut(apart ? list : gather(list));
  const [, reef, bottom] = parts.map((part) => part.top);
  const all = high + FOOT;
  const down = `V${all + 700}H0Z`;
  // A new row of hills every so often, for as long as the reef goes on.
  const hills = Array.from({ length: Math.max(1, Math.ceil((bottom - reef - 130) / 160)) }, (_, one) => reef + 52 + one * 160);
  return (
    <div className={`long-reef ${unmet ? "unmet" : ""}`} style={{ height: all }}>
      <svg viewBox={`0 0 384 ${all}`} preserveAspectRatio="none" aria-hidden="true">
        <linearGradient id={id} x2="0" y2="1"><stop className="s1" /><stop offset=".55" className="s2" /><stop offset="1" className="s3" /></linearGradient>
        <path d={`M0 0H384V${all}H0Z`} fill={`url(#${id})`} />
        {night && <g className="sparks">{Array.from({ length: Math.round(all / 22) }, (_, one) => <circle key={one} cx={(one * 137.5 + 20) % 384} cy={30 + ((one * 211) % Math.max(1, all - 60))} r={0.9 + (one % 4) * 0.45} />)}</g>}
        <School x={236} y={reef - 92} many={16} /><School x={34} y={reef - 58} k={0.7} many={11} /><School x={204} y={74} k={0.55} many={9} />
        <g transform={`translate(0 ${reef - 300})`}><Layer tone="d1" wild={0.6} points={[[-6, 300], [48, 288], [108, 330], [192, 356], [270, 326], [336, 292], [392, 306]]} close={down} /></g>
        {hills.map((at, one) => <g key={at} transform={`translate(0 ${at - 330})${one % 2 ? " translate(386 0) scale(-1 1)" : ""}`}><Layer tone={one ? "d3" : "d2"} points={[[-6, 344], [40, 326], [92, 366], [150, 404], [212, 410], [272, 386], [326, 342], [392, 340]]} close={down} grows={hill[one % 2]} /></g>)}
        <g transform={`translate(0 ${bottom - 420})`}>
          <Layer tone="sand1" wild={0} points={[[-6, 396], [90, 386], [180, 402], [270, 392], [392, 386]]} close={down} />
          <path d="M150 440q40-10 80 0t80 0 80 0M-10 546q50-12 100 0t100 0 100 0 100 0M30 664q50-12 100 0t100 0 100 0" className="ripples" />
        </g>
        <g transform={`translate(0 ${high - 526})`}><Layer tone="d4" points={[[-6, 540], [50, 526], [112, 546], [180, 552], [246, 550], [310, 532], [392, 520]]} close={down} grows={[[0.7, "coral", orange, 0.8], [1.4, "brain", rust, 0.7], [5.6, "fan", rose, 0.9], [6.2, "tubes", lilac, 0.7]]} /></g>
        {season === "halloween" && <><Pumpkin x={44} y={hills[0]} k={0.8} /><Pumpkin x={150} y={high + 24} k={1.1} /><Pumpkin x={194} y={high + 28} k={0.75} /></>}
      </svg>
      {egg && <button type="button" className="egg" style={{ left: "13%", top: high - 24 }} aria-label="An egg between the corals" onClick={egg}><svg viewBox="0 0 30 38" aria-hidden="true"><path d="M15 1C24 1 29 15 29 24A14 13 0 0 1 1 24C1 15 6 1 15 1Z" fill="#f7ddd0" /><path d="M2 19q4-5 8 0t8 0 10 0M3 28q4 5 8 0t8 0 8 0" stroke="#c77bb0" strokeWidth="3" fill="none" /><circle cx="9" cy="24" r="2" fill="#3f9aa3" /><circle cx="16" cy="24" r="2" fill="#3f9aa3" /><circle cx="23" cy="24" r="2" fill="#3f9aa3" /></svg></button>}
      {parts.map(({ zone, top, animals }) => animals.length > 0 && (
        <section key={zone} aria-label={titles[zone]}>
          <h2 style={{ top }}>{titles[zone]}</h2>
          {animals.map(({ name, dives, members, x, y }, index) => members ? (
            <button type="button" className="family" key={name} onClick={() => family(name, zone)} aria-label={`${name}, ${members.length} kinds`} style={{ left: `${x}%`, top: y }}>
              <span data-many={Math.min(3, members.length)}>{[...members].sort((a, b) => Number(!pictureOf(a)) - Number(!pictureOf(b))).slice(0, 3).map((one, at) => pictureOf(one) ? <img key={one} className={mood(one)} src={pictureOf(one)} alt="" style={{ animationDelay: `${(index + at * 2) * -0.9}s` }} /> : <i key={one} className={mood(one)}>{one[0]?.toUpperCase()}</i>)}</span>
              <b>{name}<small>{members.length} kinds</small></b>
            </button>
          ) : (
            <button type="button" className={mood(name)} data-trick={name === playing ? trickOf(name) : undefined} key={name} onClick={() => choose(name)} aria-label={dives ? `${name}, ${dives} ${dives === 1 ? "dive" : "dives"}` : name} style={{ left: `${x}%`, top: y }}>
              <span data-size={/whale|(?<!walking )shark|hammerhead|manta|devil ray|turtle|dolphin|eagle/i.test(name) ? "big" : factsOf(name)?.sort === "Sea slug" || /pygmy/i.test(name) ? "small" : undefined}>{pictureOf(name) ? <img src={pictureOf(name)} alt="" style={{ animationDelay: `${index * -0.9}s` }} /> : <i>{name[0]?.toUpperCase()}</i>}{name === "Pufferfish" && !unmet && <Hat season={season} className="on-fish" />}</span>
              <b>{name}</b>
            </button>
          ))}
        </section>
      ))}
    </div>
  );
}
