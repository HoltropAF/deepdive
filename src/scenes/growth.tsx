// What the places are built of: layers of rock and sand, with corals and sea grass that grow out of them.
import { useId } from "react";

export const red = "#e8705d", pink = "#ff9aa8", lilac = "#b974c6", orange = "#f08a63", rose = "#e9788f", rust = "#c9785f";
export type Point = [x: number, y: number];
type Kind = "coral" | "fan" | "table" | "brain" | "tubes" | "whips";
export type Growth = [at: number, kind: Kind, colour: string, size: number];

// The corals stand on 0,0 and go a little below it, so that their foot disappears into the rock.
const Shape = ({ kind, ink }: { kind: Kind; ink: string }) => {
  const line = { stroke: ink, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  if (kind === "coral") return <path d="M0 12V-15M0 -4C-3 -13 -12 -13 -14 -24V-33M0 -10C2 -19 12 -18 14 -29V-39M-14 -23C-16 -27 -21 -27 -22 -34M0 -15C0 -24 -3 -28 -3 -42M14 -28C17 -31 21 -31 22 -38" {...line} strokeWidth="5.2" />;
  if (kind === "fan") return <path d="M0 12V-46M0 -4C-9 -12 -19 -20 -22 -37M0 -4C9 -12 19 -20 22 -37M0 -12C-6 -20 -11 -29 -12 -45M0 -12C6 -20 11 -29 12 -45M-14 -20C-19 -23 -26 -24 -29 -30M14 -20C19 -23 26 -24 29 -30M-8 -25L-19 -46M8 -25L19 -46M0 -26L-5 -50M0 -26L5 -50" {...line} strokeWidth="2.1" />;
  if (kind === "whips") return <path d="M-4 12C-4 -26 -18 -34 -15 -62M0 12C2 -30 11 -44 5 -78M4 12C10 -22 23 -28 24 -52M-2 8C-9 -10 -25 -18 -27 -36" {...line} strokeWidth="2.8" />;
  if (kind === "table") return <><path d="M-44 -23C-26 -31 26 -31 44 -23C32 -17 12 -15 8 -7L9 14H-9L-8 -7C-12 -15 -32 -17 -44 -23Z" fill={ink} /><path d="M-41 -23C-24 -29 24 -29 41 -23" stroke="#fff" strokeOpacity=".28" strokeWidth="1.6" fill="none" /></>;
  if (kind === "brain") return <><path d="M-27 14C-30 -26 30 -26 27 14Z" fill={ink} /><path d="M-19 -3q5-6 9 0t9 0 9 0 9 0M-13 -11q4-4 8 0t8 0 8 0" stroke="#02141a" strokeOpacity=".22" strokeWidth="1.8" fill="none" strokeLinecap="round" /></>;
  return <><path d="M-17 14L-20 -24Q-13 -29 -7 -24L-5 14ZM-7 14L-6 -44Q1 -49 8 -44L8 14ZM5 14L11 -30Q17 -34 22 -29L17 14Z" fill={ink} /><path d="M-19 -24a6 2.6 0 0 1 12 0a6 2.6 0 0 1 -12 0M-6 -44a7 3 0 0 1 14 0a7 3 0 0 1 -14 0M11 -30a5.5 2.5 4 0 1 11 1a5.5 2.5 4 0 1 -11 -1" fill="#02141a" opacity=".5" /></>;
};

// A smooth line through the points: where you are on it, and which way it runs there.
export function onLine(points: Point[], at: number): { x: number; y: number; dx: number; dy: number } {
  const from = Math.min(points.length - 2, Math.max(0, Math.floor(at)));
  const t = at - from;
  const [a, b, c, d] = [-1, 0, 1, 2].map((step) => points[Math.min(points.length - 1, Math.max(0, from + step))]);
  const way = (n: 0 | 1) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
  const slope = (n: 0 | 1) => 0.5 * (c[n] - a[n] + 2 * (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t + 3 * (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t);
  return { x: way(0), y: way(1), dx: slope(0), dy: slope(1) };
}
const traced = (points: Point[]) => `M${Array.from({ length: (points.length - 1) * 8 + 1 }, (_, one) => { const { x, y } = onLine(points, one / 8); return `${x.toFixed(1)} ${y.toFixed(1)}`; }).join("L")}`;
export const some = (one: number) => { const value = Math.sin(one * 127.1 + 3.7) * 43758.5453; return value - Math.floor(value); };

// A layer of rock or sand. What grows on it is drawn first and the rock over its foot, so it really comes out of the rock.
// The water is on the left hand side of the line; small growth in the colour of the rock makes the edge alive.
export function Layer({ tone, points, close, grows = [], wild = 1, hole, bare }: { tone: string; points: Point[]; close: string; grows?: Growth[]; wild?: number; hole?: Point[]; bare?: boolean }) {
  const id = useId();
  const inks = [...new Set(grows.map(([, , colour]) => colour))];
  const place = (line: Point[], at: number, size: number, level = false) => {
    const { x, y, dx, dy } = onLine(line, at);
    const long = Math.hypot(dx, dy) || 1;
    const [outX, outY] = [dy / long, -dx / long];
    // Corals grow away from the rock, but also up to the light.
    const lean = (Math.atan2(outX, -outY) * 180) / Math.PI * 0.62;
    // Plates lie flat, like a shelf on the rock.
    if (level) return `translate(${(x + outX * 15 * size).toFixed(1)} ${(y + (outY < -0.8 ? 3 : 14) * size).toFixed(1)}) scale(${size.toFixed(2)})`;
    return `translate(${(x - outX * 3 * size).toFixed(1)} ${(y - outY * 3 * size).toFixed(1)}) rotate(${lean.toFixed(1)}) scale(${size.toFixed(2)})`;
  };
  const fringe = (line: Point[], seed: number) => Array.from({ length: Math.round((line.length - 1) * 4 * wild) }, (_, one) => {
    const at = ((one + some(one + seed)) / ((line.length - 1) * 4 * wild)) * (line.length - 1);
    return <g key={one} transform={place(line, at, (bare ? 0.16 : 0.24) + some(one * 3 + seed) * (bare ? 0.24 : 0.34))}><Shape kind={(bare ? (["coral", "fan", "whips"] as const) : (["coral", "brain", "whips", "fan", "brain", "tubes"] as const))[Math.floor(some(one * 7 + seed) * (bare ? 3 : 6))]} ink="currentColor" /></g>;
  });
  return (
    <g className={`layer ${tone}`}>
      {inks.map((colour, one) => <linearGradient key={colour} id={`${id}-${one}`} gradientUnits="userSpaceOnUse" x1="0" y1="-52" x2="0" y2="4"><stop style={{ stopColor: `color-mix(in srgb,${colour} var(--near),var(--tone))` }} /><stop offset=".55" style={{ stopColor: `color-mix(in srgb,${colour} calc(var(--near) * .72),var(--tone))` }} /><stop offset="1" style={{ stopColor: "var(--tone)" }} /></linearGradient>)}
      {fringe(points, points[1][1])}{hole && fringe(hole, 9)}
      {grows.map(([at, kind, colour, size], one) => <g key={one} transform={at < 0 && hole ? place(hole, -at, size) : place(points, at, size, kind === "table")}><Shape kind={kind} ink={`url(#${id}-${inks.indexOf(colour)})`} /></g>)}
      <path d={`${traced(points)}${close}${hole ? `${traced(hole)}Z` : ""}`} fill="currentColor" fillRule="evenodd" />
      <path d={traced(points)} className="lit" />
    </g>
  );
}
// Where a layer ends: at the bottom of the picture, from side to side or only on the right.
export const floor = "V720H0Z", side = "V720Z";

// A post of a pier, overgrown on both sides.
export const Post = ({ x, wide, tone, foot, grows, wild = 0.8 }: { x: number; wide: number; tone: string; foot: number; grows?: Growth[]; wild?: number }) => {
  const steps = 9;
  const wobble = (one: number) => (some(one + x) - 0.3) * wide * 0.2;
  const left = Array.from({ length: steps }, (_, one): Point => [x - wobble(one), foot - (one * (foot + 20)) / (steps - 1)]);
  const right = Array.from({ length: steps }, (_, one): Point => [x + wide + wobble(one + 40), -20 + (one * (foot + 20)) / (steps - 1)]);
  return <Layer tone={tone} wild={wild} points={[...left, ...right]} close="Z" grows={grows} bare />;
};

export const Grass = ({ points, many, tone, high = 1 }: { points: Point[]; many: number; tone: string; high?: number }) => <g className={`layer ${tone}`} stroke="currentColor" strokeLinecap="round" fill="none">{Array.from({ length: many }, (_, one) => {
  const { x, y } = onLine(points, ((one + some(one)) / many) * (points.length - 1));
  const tall = (24 + some(one * 5) * 34) * high;
  const bend = 5 + some(one * 9) * 12;
  return <path key={one} strokeWidth={(2 + some(one * 3) * 1.8).toFixed(1)} d={`M${x.toFixed(1)} ${(y + 6).toFixed(1)}q${(-bend * 0.4).toFixed(1)} ${(-tall * 0.6).toFixed(1)} ${bend.toFixed(1)} ${(-tall).toFixed(1)}`} />;
})}</g>;
