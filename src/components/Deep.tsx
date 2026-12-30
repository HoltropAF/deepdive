// The world around the log form: from the dive shop to the reef. It follows what you fill in: the weather, the waves, where you went in, how far you could see and who you met.
import { Coral, Fan } from "../scenes/small";
import { Sky } from "./Daylight";

const fish = [[0, 0], [24, 9], [47, -3], [13, 22], [38, 25], [64, 15], [80, 30], [56, 38]];
export const Shoal = ({ className = "" }: { className?: string }) => <svg className={`shoal ${className}`} viewBox="-2 -10 102 62" aria-hidden="true">{fish.map(([x, y]) => <path key={x} transform={`translate(${x} ${y})`} d="M0 0q7-6 15 0l5-4v8l-5-4q-8 6-15 0z" />)}</svg>;

const cloud = "M10 60q-14-22 14-28 4-26 34-22 14-18 38-6 24-4 28 20 26 2 20 36z";
const drops = Array.from({ length: 34 }, (_, one) => [(one * 73) % 400, (one * 131) % 300] as const);
export const Air = ({ night, entry }: { night: boolean; entry: string }) => (
  <div className="air" aria-hidden="true">
    <Sky night={night} boat={entry === "boat" || entry === "liveaboard"} />
    <svg className="heavy" viewBox="0 0 384 200" preserveAspectRatio="xMidYMin meet"><path d={cloud} transform="translate(176 44) scale(1.05)" /><path d={cloud} transform="translate(-26 78) scale(1.15)" className="more" /><path d={cloud} transform="translate(286 104) scale(.9)" className="more" /></svg>
    <svg className="gusts" viewBox="0 0 384 200" preserveAspectRatio="xMidYMin meet"><path d="M30 96h112q20 0 20-14t-16-12M6 122h196q22 0 22 15t-18 12M210 74h88q16 0 16-12t-13-10M250 156h96" /></svg>
    <svg className="rain" viewBox="0 0 384 300" preserveAspectRatio="xMidYMid slice"><g>{drops.map(([x, y]) => <path key={x} d={`M${x} ${y}l-5 17M${x} ${y - 300}l-5 17`} />)}</g></svg>
    {entry === "shore" && <svg className="ashore" viewBox="0 0 200 110"><path d="M118 74Q112 40 130 16" stroke="#8a6245" strokeWidth="6" fill="none" strokeLinecap="round" /><path d="M130 17Q104 4 92 24Q112 14 130 17Q118 28 114 44Q126 30 130 17Q152 2 168 20Q148 12 130 17Q146 28 146 44Q136 30 130 17" fill="#3f8a63" /><path d="M36 110Q70 76 120 72T200 66V110Z" fill="#efd9ac" /></svg>}
    {entry === "jetty" && <svg className="ashore" viewBox="0 0 200 110"><path d="M88 68h112v9H88z" fill="#a37350" /><path d="M98 77v33M134 77v33M170 77v33M98 68V52M134 68V52" stroke="#7a5237" strokeWidth="6" strokeLinecap="round" /><path d="M98 56q18 9 36 0t66 0" stroke="#fdf3df" strokeWidth="2.500" fill="none" /></svg>}
  </div>
);

// Where a dive starts: the suits on the rail, the masks on the shelf and the tanks filled. The lamp is on when you dive at night.
const Suit = ({ x, dark, sleeve }: { x: number; dark: string; sleeve: string }) => (
  <g transform={`translate(${x} 26)`}>
    <path d="M0-14q-7 0-7-6M0-14L-20-4M0-14L20-4" stroke="#a9b2b8" strokeWidth="2.500" fill="none" />
    <path d="M-9-8Q0-2 9-8L22 0L30 52L20 54L15 22V58L17 128H4L0 74L-4 128H-17L-15 58V22L-20 54L-30 52L-22 0z" fill={dark} />
    <path d="M-22 0L-30 52L-20 54L-15 22zM22 0L30 52L20 54L15 22z" fill={sleeve} />
    <path d="M0-4V40" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
  </g>
);
const Tank = ({ x, colour }: { x: number; colour: string }) => (
  <g transform={`translate(${x} 176)`}>
    <rect x="-5" y="-96" width="10" height="13" rx="2" fill="#8b939a" /><path d="M-11-96h22" stroke="#59636b" strokeWidth="5" strokeLinecap="round" />
    <path d="M-16-65q0-19 16-19t16 19V0H-16z" fill={colour} /><path d="M-16-36h32v9h-32z" fill="#fff" opacity=".85" /><path d="M-10-65q0-11 6-13V0h-6z" fill="#fff" opacity=".22" /><path d="M-18-5h36V3h-36z" fill="#22343c" />
  </g>
);
const Mask = ({ x }: { x: number }) => <g transform={`translate(${x} 36) scale(.55)`}><path d="M-34-12Q0-22 34-12Q38 12 18 14Q8 14 4 4Q0 0-4 4Q-8 14-18 14Q-38 12-34-12z" fill="#0d1f26" /><path d="M-28-8Q-14-13-3-11V-2Q-8 9-18 9Q-30 8-28-8zM28-8Q14-13 3-11V-2Q8 9 18 9Q30 8 28-8z" fill="#8fd6e2" /><path d="M-23-5l8-3M9-6l8-2" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" /></g>;
export const Shop = () => (
  <div className="shop" aria-hidden="true">
    <svg className="lamp" viewBox="0 0 120 90"><path d="M60 0V34" stroke="#0d1f26" strokeWidth="3" /><path d="M34 60Q38 34 60 34T86 60Z" fill="#e2654f" /><path d="M50 60a10 8 0 0 0 20 0z" className="bulb-glass" /></svg>
  </div>
);

// It stands on the floor, and takes the room that the list above it leaves.
export const Gear = () => (
  <div className="gear-room" aria-hidden="true">
    <svg className="gear-wall" viewBox="0 0 384 180" preserveAspectRatio="xMidYMax meet">
      <path d="M14 4H250M268 50H376" stroke="#c79a6e" strokeWidth="7" strokeLinecap="round" />
      <Suit x={54} dark="#14252d" sleeve="#3f95a7" /><Suit x={124} dark="#23363f" sleeve="#e2654f" /><Suit x={194} dark="#14252d" sleeve="#c77bb0" />
      <Mask x={296} /><Mask x={350} /><Tank x={284} colour="#b98cc4" /><Tank x={320} colour="#4c93a3" /><Tank x={356} colour="#e2654f" />
    </svg>
  </div>
);

// Where your logbook lies when the dive is over.
export const Table = () => <svg className="on-table" viewBox="0 0 384 110" aria-hidden="true"><g transform="translate(96 58) scale(1.9) rotate(-6)"><g transform="translate(-296 -36)"><Mask x={296} /></g></g><g transform="translate(296 52) rotate(62)"><rect x="-7" y="-58" width="14" height="92" rx="7" fill="#e2654f" /><path d="M-7 34h14L0 52z" fill="#fdf3e4" /><path d="M-2.500 45h5L0 52z" fill="#17323b" /></g></svg>;

// The better you could see, the more there is to see in the distance. The current draws lines in the water.
export const View = () => (
  <div className="view" aria-hidden="true">
    <svg className="distance" viewBox="0 0 384 180" preserveAspectRatio="none"><path d="M0 120Q50 40 104 92T206 74T300 34T384 96V180H0Z" /><path d="M0 150Q80 96 160 138T320 104T384 130V180H0Z" /></svg>
    <svg className="drift" viewBox="0 0 384 400" preserveAspectRatio="xMidYMid slice"><path d="M-40 60q50-12 100 0t100 0M190 118q50-12 100 0t100 0M20 196q50-12 100 0t100 0M210 262q50-12 100 0t100 0M-20 334q50-12 100 0t100 0" /></svg>
    <Shoal />
  </div>
);

export const Seabed = () => (
  <svg className="seabed" viewBox="0 0 384 170" preserveAspectRatio="none" aria-hidden="true">
    <Fan x={128} y={74} c="#c77bd0" /><Coral x={300} y={62} c="#f0745f" /><path d="M0 84Q70 32 150 72T300 60T384 76V170H0Z" className="far" />
    <Coral x={76} y={116} c="#f0745f" k={1.1} turn={-4} /><Fan x={152} y={120} c="#ff9aa8" k={0.8} turn={6} /><Coral x={348} y={114} c="#c77bd0" /><path d="M0 128Q90 84 200 120T384 108V170H0Z" className="near" />
  </svg>
);
