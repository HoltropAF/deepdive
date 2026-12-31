import type { Season } from "../seasons";

// The sky above the reef, with the sun by day and the full moon by night, and the light they send into the water. Every ray points back to the middle of them.
const WIDE = 900, HIGH = 620;
// Where the middle of the sun is, from the right and from the top. The style of .orb puts it there too.
const RIGHT = 46, TOP = 46;
const x = WIDE - RIGHT;
// Every ray: which way it points (0 is straight down, more is further to the left) and how wide it opens, in degrees.
const rays = [[-15, 7], [-2, 5], [10, 7], [23, 5], [35, 8], [49, 5], [63, 6]];
// Drawn a few times, each a little narrower: soft edges without a blur, which would keep a phone busy.
const soft = [1.3, 1, 0.7];
const at = (angle: number) => { const turn = (angle * Math.PI) / 180; return `${(x - Math.sin(turn) * 1000).toFixed(1)} ${(TOP + Math.cos(turn) * 1000).toFixed(1)}`; };


export const Rays = () => (
  <div className="sunlight" aria-hidden="true">
    <svg className="from-the-sun" width={WIDE} height={HIGH} viewBox={`0 0 ${WIDE} ${HIGH}`} style={{ transformOrigin: `${x}px ${TOP}px` }}>
      <radialGradient id="sun-rays" gradientUnits="userSpaceOnUse" cx={x} cy={TOP} r="700"><stop offset=".25" stopColor="#effcff" stopOpacity=".17" /><stop offset=".6" stopColor="#dff8ff" stopOpacity=".07" /><stop offset="1" stopColor="#dff8ff" stopOpacity="0" /></radialGradient>
      <g fill="url(#sun-rays)">{rays.flatMap(([way, open]) => soft.map((part) => <path key={`${way} ${part}`} d={`M${x} ${TOP}L${at(way - (open * part) / 2)}L${at(way + (open * part) / 2)}Z`} />))}</g>
    </svg>
  </div>
);

const stars = [[24, 30], [66, 14], [118, 34], [170, 12], [206, 40], [238, 18], [272, 60], [366, 22], [354, 92], [14, 88], [90, 170], [196, 186], [300, 176], [40, 196], [368, 160]];
// `boat`: whoever went in from a boat sees one sail by now and then.
const flags = Array.from({ length: 12 }, (_, one) => one);
const hang = (x: number) => 12 + 26 * (1 - ((x - 192) / 192) ** 2);
// What hangs in the air on a special day: lights, flags or fireworks.
const Feast = ({ season }: { season: Season | "" }) => {
  if (season === "christmas") return <svg className="feast" viewBox="0 0 384 60"><path d={`M0 12Q192 64 384 12`} stroke="#17434f" strokeWidth="2" fill="none" />{flags.map((one) => <ellipse key={one} className="bulb" cx={18 + one * 31.6} cy={hang(18 + one * 31.6) + 6} rx="4.500" ry="6.500" fill={["#f2988a", "#8fe6dc", "#cdbcff", "#fdf3e9"][one % 4]} style={{ animationDelay: `${(one % 4) * -0.7}s` }} />)}</svg>;
  if (season === "birthday" || season === "kingsday") return <svg className="feast" viewBox="0 0 384 60"><path d="M0 12Q192 64 384 12" stroke="#ffffffb0" strokeWidth="1.500" fill="none" />{flags.map((one) => <path key={one} d="M-9 0H9L0 17Z" transform={`translate(${18 + one * 31.6} ${hang(18 + one * 31.6)})`} fill={season === "kingsday" ? ["#f0813a", "#f6a267"][one % 2] : ["#f2988a", "#8fe6dc", "#cdbcff"][one % 3]} />)}</svg>;
  if (season === "newyear") return <svg className="feast" viewBox="0 0 384 60">{[[62, 30, "#ff9c8a"], [176, 24, "#ffffff"], [292, 32, "#d9ccff"]].map(([left, top, colour], one) => <g key={left} className="bang" style={{ animationDelay: `${one * 0.9}s`, transformOrigin: `${left}px ${top}px` }} stroke={String(colour)} strokeWidth="3" strokeLinecap="round">{flags.map((ray) => <path key={ray} d="M0 -9V-24" transform={`translate(${left} ${top}) rotate(${ray * 30})`} />)}</g>)}</svg>;
  return null;
};
export const Sky = ({ night, boat, season = "" }: { night: boolean; boat: boolean; season?: Season | "" }) => (
  <div className="sky" aria-hidden="true">
    <svg className="orb" viewBox="0 0 160 160">
      <radialGradient id="sun-glow"><stop stopColor="#fff" stopOpacity=".75" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></radialGradient>
      <circle cx="80" cy="80" r="80" fill="url(#sun-glow)" opacity={night ? 0.45 : 1} />
      {night ? <><circle cx="80" cy="80" r="16" fill="#e9f3fb" /><g fill="#b9cfe2"><circle cx="74.500" cy="75.500" r="3.700" /><circle cx="86" cy="82" r="4.500" /><circle cx="77" cy="88" r="2.400" /><circle cx="84.500" cy="72" r="1.900" /></g></> : <circle cx="80" cy="80" r="17" fill="#fff" />}
    </svg>
    {night ? stars.map(([left, top], one) => <i key={left} className="star" style={{ left: `${left / 3.84}%`, top, scale: `${0.7 + (one % 3) * 0.3}` }} />) : <svg className="clouds" viewBox="0 0 384 60"><path d="M22 40q3-13 17-11 7-14 21-8 14-3 17 10 14-1 16 9zM214 52q3-9 12-8 6-10 16-5 11-2 13 7 9 0 11 6z" /></svg>}
    <Feast season={season} />
    <svg className="waterline" viewBox="0 0 384 14" preserveAspectRatio="none"><path className="above" d="M0 0H384V7Q359 1 336 7T288 7T240 7T192 7T144 7T96 7T48 7T0 7Z" /><path className="edge" d="M384 7Q359 1 336 7T288 7T240 7T192 7T144 7T96 7T48 7T0 7" /></svg>
    {boat && <svg className="boat" viewBox="0 0 92 56"><path d="M58 27V5" stroke="#eef9fb" strokeWidth="2" /><path d="M58 5h19v13H58z" fill="#e2654f" /><path d="M58 5l19 13" stroke="#fff" strokeWidth="3.500" /><path d="M24 40V26q0-3 3-3h25q3 0 5 3l8 14z" fill="#f2fafb" /><path d="M29 28h9v7h-9zM42 28h8.500l5 7H42z" fill="#2f6a7a" /><path d="M20 23h38" stroke="#d6ebef" strokeWidth="3" strokeLinecap="round" /><path d="M8 27v13M8 27h9v13" stroke="#d6ebef" strokeWidth="2" fill="none" /><path d="M2 39H90Q84 54 74 56H12Q4 54 2 39Z" fill="#17434f" /><path d="M2.500 42H89L86.500 47H4z" fill="#e98a72" /></svg>}
  </div>
);
