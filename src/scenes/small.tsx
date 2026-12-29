// The same kind of places, drawn small for the cards in Logs and the page of a trip.
import { useId } from "react";

// Corals fade into the rock at their foot, and are drawn before the rock so that they grow out of it.
type Growing = { x: number; y: number; c: string; k?: number; turn?: number };
const Grown = ({ x, y, c, k = 1, turn = 0, d, width }: Growing & { d: string; width: number }) => {
  const id = useId();
  return <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`}><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="-40" x2="0" y2="2"><stop style={{ stopColor: `color-mix(in srgb,${c} 82%,var(--rock))` }} /><stop offset=".55" style={{ stopColor: `color-mix(in srgb,${c} 58%,var(--rock))` }} /><stop offset="1" style={{ stopColor: "var(--rock)" }} /></linearGradient><path d={d} stroke={`url(#${id})`} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>;
};
export const Coral = (props: Growing) => <Grown {...props} width={5} d="M0 10V-15M0 -4C-3 -13 -12 -13 -14 -24V-33M0 -10C2 -19 12 -18 14 -29V-39M-14 -23C-16 -27 -21 -27 -22 -34M0 -15C0 -24 -3 -28 -3 -42" />;
export const Fan = (props: Growing) => <Grown {...props} width={2.2} d="M0 10V-46M0 -4C-9 -12 -19 -20 -22 -37M0 -4C9 -12 19 -20 22 -37M0 -12C-6 -20 -11 -29 -12 -45M0 -12C6 -20 11 -29 12 -45M-14 -20C-19 -23 -26 -24 -29 -30M14 -20C19 -23 26 -24 29 -30" />;
const red = "#f0745f", pink = "#ff9aa8", lilac = "#c77bd0";

export const Wreck = () => <>
  <path d="M0 210V158C60 144 120 160 190 156C250 152 290 140 328 148V210Z" className="far" />
  <g transform="translate(66 34) rotate(7 110 80)">
    <Coral x={206} y={72} c={pink} k={0.5} /><Fan x={22} y={80} c={red} k={0.45} turn={-8} />
    <path d="M0 74C44 84 176 84 236 58L220 122C160 138 60 136 22 122Z" fill="#0b303b" /><path d="M0 74C44 84 176 84 236 58" stroke="#e0885c" strokeWidth="2.6" fill="none" />
    <path d="M64 78V50H124V80M80 50V30H108V50" fill="#0f3d4a" /><path d="M72 58h8v7h-8zM88 58h8v7h-8zM104 58h8v7h-8z" fill="#8fe0e4" opacity=".55" />
    <path d="M160 78V4M160 10L200 64M160 10L128 58M150 26H172M40 84V48M40 54L66 78M40 54L18 76" stroke="#0f3d4a" strokeWidth="4" strokeLinecap="round" fill="none" />
    <g fill="#1c6675">{[60, 84, 108, 132].map((x) => <circle key={x} cx={x} cy="99" r="4.6" />)}</g><path d="M168 92l24-5 7 21-26 7z" fill="#051a21" />
  </g>
  <Coral x={296} y={174} c={red} /><Fan x={22} y={178} c={lilac} k={0.8} /><Coral x={268} y={176} c={pink} k={0.6} /><Fan x={62} y={176} c={red} k={0.45} />
  <path d="M0 210V178C70 166 130 180 200 176C260 174 300 166 328 170V210Z" className="near" />
</>;
export const Reef = () => <>
  <path d="M0 210V104C24 92 44 100 58 120C78 134 98 136 118 156C150 172 210 166 236 146C256 122 286 116 328 120V210Z" className="far" />
  <Coral x={26} y={148} c="#ff8e66" k={0.95} turn={-4} /><Fan x={58} y={153} c={lilac} k={0.95} turn={12} /><Coral x={84} y={166} c={pink} k={0.7} turn={14} /><Fan x={256} y={166} c="#ff7f9c" turn={-12} /><Coral x={286} y={157} c={pink} k={0.9} turn={-6} /><Coral x={314} y={157} c="#ff8e66" k={0.95} /><Fan x={128} y={180} c={red} k={0.5} turn={6} />
  <path d="M0 210V150C30 138 62 152 92 168C140 184 210 180 250 166C284 152 306 152 328 156V210Z" className="mid" />
  <path d="M0 210V186C80 176 170 192 240 188C280 186 310 180 328 182V210Z" className="near" />
</>;
export const Pier = ({ lights }: { lights: boolean }) => <>
  <path d="M0 16H328" stroke="#cfe6ff" strokeOpacity=".5" strokeWidth="1.6" />
  {([[50, 62, 1], [38, 122, -1], [122, 92, -1], [134, 150, 1], [208, 72, -1], [220, 142, 1], [290, 112, -1], [290, 60, -1], [50, 168, 1], [290, 174, -1]] as const).map(([x, y, way], index) => index % 2 ? <Fan key={index} x={x} y={y} turn={way * 58} k={0.46} c={[lilac, pink, "#ff8e66"][index % 3]} /> : <Coral key={index} x={x} y={y} turn={way * 58} k={0.5} c={[pink, "#ff8e66", lilac][index % 3]} />)}
  <path d="M44 0V210M128 0V210M214 0V210M296 0V210" className="posts" strokeWidth="13" /><path d="M39 0V210M123 0V210M209 0V210M291 0V210" className="edges" strokeWidth="3" />
  {lights && [[84, 58, 8], [98, 88, 6], [172, 46, 9], [252, 64, 8], [262, 110, 6]].map(([x, y, count]) => Array.from({ length: count }, (_, one) => <circle key={`${x}-${one}`} className="light" cx={x + Math.sin(one * 0.9) * 2.4} cy={y + one * 8} r={2.5 - one * 0.18} style={{ animationDelay: `${one * 0.16 + x * 0.02}s` }} />))}
  <path d="M0 210V184C80 174 170 192 240 186C280 184 310 178 328 180V210Z" className="near" />
</>;
export const Sand = () => <>
  <path d="M0 210V160C70 146 150 166 220 158C270 152 300 156 328 150V210Z" fill="#cfc3a8" opacity=".5" /><Fan x={40} y={180} c={lilac} k={0.8} /><Coral x={288} y={180} c="#ff8e66" k={0.9} /><path d="M0 210V182C80 170 170 188 328 176V210Z" fill="#7b725f" opacity=".7" />
</>;
