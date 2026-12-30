// The drawings of the Library: a dive shop for every school, and a diver for every buddy.
import { isGroup, isStranger } from "../cards";
import { faceOf, pick } from "../faces";

const shops = [["#e2654f", "#f4ede3"], ["#4c93a3", "#dfeef0"], ["#b98cc4", "#f4e6ec"], ["#5f9a7a", "#e8efe2"], ["#d98a5f", "#f6e9e0"], ["#5d78b0", "#e4e9f3"]];
const Flag = ({ x = 128, y = 28 }: { x?: number; y?: number }) => <><path d={`M${x} ${y}V${y - 24}`} stroke="#8b939a" strokeWidth="3" /><path d={`M${x} ${y - 24}h22v14h-22z`} fill="#e2503f" /><path d={`M${x} ${y - 24}l22 14`} stroke="#fff" strokeWidth="4" /></>;
const Planks = ({ from, to }: { from: number; to: number }) => <path d={[62, 80, 98].map((y) => `M${from} ${y}H${to}`).join("")} stroke="#02141a" strokeOpacity=".1" strokeWidth="1.500" />;
const Pane = ({ x, y, w = 28, h = 24 }: { x: number; y: number; w?: number; h?: number }) => <><path d={`M${x} ${y}h${w}v${h}h-${w}z`} fill="#8fd6e2" /><path d={`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`} stroke="#fff" strokeWidth="2.500" /></>;
// A beach hut, a boathouse, a house at the harbour, and a boat you live on.
const buildings = [
  (paint: string, wall: string) => <><path d="M20 44H140V113H20z" fill={wall} /><Planks from={20} to={140} /><path d="M92 62h30v51H92z" fill="#17404c" /><circle cx="98" cy="88" r="2" fill="#e9d9bd" /><Pane x={34} y={62} w={44} h={28} />{[0, 1, 2, 3, 4, 5, 6].map((one) => <path key={one} d={`M${14 + one * 18.9} 34h18.900v14a9.400 8 0 0 1-18.900 0z`} fill={one % 2 ? "#fdf3e4" : paint} />)}<path d="M10 28H150V36H10z" fill="#8a5a3c" /><Flag /></>,
  (paint: string, wall: string) => <><path d="M26 54L80 18l54 36V113H26z" fill={paint} /><Planks from={26} to={134} /><path d="M14 58L80 13l66 45-6 7L80 25 20 65z" fill="#5d4030" /><path d="M48 66h64v47H48z" fill={wall} /><path d="M80 66v47M48 66l32 47M112 66L80 113M80 66L48 113M80 66l32 47" stroke="#8a5a3c" strokeWidth="2.500" opacity=".55" /><circle cx="80" cy="45" r="8" fill="#8fd6e2" stroke="#fff" strokeWidth="2.500" /><path d="M36 113V80q4-10 8 0v33z" fill="#f3c9a0" /><Flag x={118} y={38} /></>,
  (paint: string, wall: string) => <><path d="M34 22H126V113H34z" fill={wall} /><path d="M28 14H132V24H28z" fill={paint} /><Pane x={44} y={32} /><Pane x={88} y={32} /><path d="M34 66H126v7H34z" fill={paint} /><path d="M30 73h100l5 10H25z" fill="#fdf3e4" /><path d="M42 73h14l-2 10H38zM70 73h14v10H69zM98 73h14l4 10h-16z" fill={paint} /><path d="M46 86h26v27H46z" fill="#17404c" /><path d="M84 88h34v17H84z" fill="#8fd6e2" /><Flag x={112} y={16} /></>,
  (paint: string, wall: string) => <><path d="M6 86H156L142 118H24z" fill={wall} /><path d="M6 86H156l-4 9H10z" fill={paint} /><path d="M34 58h92v28H34z" fill="#fdf8ee" /><path d="M50 34h58v24H50z" fill="#fdf8ee" /><path d="M44 30h70v6H44zM28 55h104v5H28z" fill={paint} /><path d="M56 41h12v11H56zM73 41h12v11H73zM90 41h12v11H90z" fill="#8fd6e2" />{[46, 66, 86, 106].map((x) => <circle key={x} cx={x} cy={72} r="6" fill="#8fd6e2" stroke="#c9b89a" strokeWidth="2" />)}<path d="M136 86V62M146 86V66" stroke="#8b939a" strokeWidth="2" /><Flag x={80} y={30} /></>,
];
// Which one a school gets, until you choose: a liveaboard is a boat, and the others are spread out by their name.
export const SHOPS = buildings.length * shops.length;
export function shopOf({ name, dives, card }: { name: string; dives: Array<{ entry: string }>; card?: { look?: number } }) {
  if (card?.look) return card.look;
  const own = pick(name, SHOPS), boat = dives.filter((dive) => dive.entry === "liveaboard").length * 2 > dives.length;
  return boat ? own - (own % 4) + 3 : own % 4 === 3 ? own - 3 : own;
}
export function Shopfront({ look }: { look: number }) {
  const [paint, wall] = shops[Math.floor(look / 4) % shops.length], boat = look % 4 === 3;
  return <svg className={`shopfront ${boat ? "afloat" : ""}`} viewBox="0 0 160 124" aria-hidden="true">{!boat && <path className="beach" d="M0 112Q40 102 80 110T160 106V124H0z" fill="#e9d9bd" />}{buildings[look % 4](paint, wall)}</svg>;
}

const suits = ["#e2654f", "#4c93a3", "#b98cc4", "#5f9a7a", "#d98a5f", "#5d78b0"], skins = ["#f0c6a2", "#d9a07a", "#a86f4c", "#7a4c34"], hairs = ["#4a3126", "#1f1a1c", "#a5643a", "#c99a62", "#8d8f94"];
const styles = [
  <path key="short" d="M29 50Q26 16 60 15t31 35Q84 30 60 30T29 50z" />,
  <path key="long" d="M29 48Q24 14 60 14t31 34l4 44q-10 4-14-2l2-40Q80 30 60 30T37 50l2 40q-4 6-14 2z" />,
  <path key="bun" d="M29 48Q26 18 60 18t31 30Q84 32 60 32T29 48zM48 12a12 11 0 0 1 24 0a12 11 0 0 1-24 0z" />,
  <path key="curly" d="M27 52q-8-8 0-15-2-11 9-12 4-11 15-8 9-8 18 0 11-3 15 8 11 1 9 12 8 7 0 15Q88 32 60 32T27 52z" />,
  <path key="tail" d="M29 50Q26 16 60 15t31 35Q84 30 60 30T29 50zM84 24q28 2 25 50q-12-4-14-20z" />,
  <path key="bob" d="M27 50Q22 14 60 14t33 36v24q-8 4-12-2l1-28Q60 26 38 44l1 28q-4 6-12 2z" />,
  <path key="hood" d="M25 60Q20 12 60 12t35 48q-2 28-16 32H41Q27 88 25 60zM36 52q2 30 24 30t24-30Q84 32 60 32T36 52z" fillRule="evenodd" />,
  <path key="beard" d="M29 50Q26 16 60 15t31 35Q84 30 60 30T29 50zM31 58q4 30 29 30t29-30q-6 9-14 7-15-5-30 0-8 2-14-7z" />,
];
// The later ones have masks in other colours, and a hood comes in colours of its own.
const masks = ["#3f7f5a", "#c9527a", "#2f6f9a", "#e08a3c", "#7a5ea8"], hoods = ["#2c5560", "#1c2a30", "#8a3f4c", "#44603f", "#4a4a78"];
const Head = ({ suit, skin, hair, style }: { suit: string; skin: string; hair: string; style: number }) => <>
  <path d="M22 120q2-38 38-38t38 38z" fill="#17303a" /><path d="M42 90q18 12 36 0l4 30H38z" fill="#22323b" /><path d="M46 92l-3 28M74 92l3 28" stroke={suit} strokeWidth="3" /><path d="M60 97v23" stroke="#4b5f69" strokeWidth="2" /><rect x="12" y="78" width="16" height="42" rx="8" fill="#d8e3e6" />
  {style === 1 && <g fill={hair}>{styles[1]}</g>}
  <ellipse cx="60" cy="52" rx="29" ry="32" fill={skin} /><g fill={hair}>{style === 1 ? <path d="M29 50Q26 16 60 15t31 35Q84 30 60 30T29 50z" /> : styles[style]}</g>
  <path d="M31 42Q60 34 89 42Q92 62 76 63Q66 63 60 55Q54 63 44 63Q28 62 31 42z" fill={suit} /><path d="M36 45Q48 41 57 43V51Q52 58 44 58Q35 57 36 45zM84 45Q72 41 63 43V51Q68 58 76 58Q85 57 84 45z" fill="#bfeaf2" /><path d="M40 48l8-3M70 47l8-2" stroke="#fff" strokeWidth="3" strokeLinecap="round" /><path d="M50 72q10 8 20 0" stroke="#5a2f26" strokeWidth="3" fill="none" strokeLinecap="round" />
</>;
// Tapping the portrait goes to the next look, so it can look a bit like them.
export function Portrait({ name, look }: { name: string; look?: number }) {
  if (isGroup(name)) return <svg viewBox="0 0 120 120" aria-hidden="true"><g transform="translate(-14 34) scale(.72)" opacity=".85"><Head suit="#4c93a3" skin={skins[2]} hair={hairs[1]} style={1} /></g><g transform="translate(48 34) scale(.72)" opacity=".85"><Head suit="#b98cc4" skin={skins[0]} hair={hairs[2]} style={3} /></g><g transform="translate(12 16) scale(.86)"><Head suit="#e2654f" skin={skins[1]} hair={hairs[0]} style={0} /></g></svg>;
  if (isStranger(name)) return <svg viewBox="0 0 120 120" aria-hidden="true"><g fill="#6f8f98"><path d="M22 120q2-38 38-38t38 38z" /><ellipse cx="60" cy="50" rx="30" ry="33" /></g><path d="M31 42Q60 34 89 42Q92 62 76 63Q66 63 60 55Q54 63 44 63Q28 62 31 42z" fill="#3f6470" /><path d="M36 45Q48 41 57 43V51Q52 58 44 58Q35 57 36 45zM84 45Q72 41 63 43V51Q68 58 76 58Q85 57 84 45z" fill="#cfe6eb" /><path d="M53 98a7 6 0 1 1 10 5q-3 2-3 5M60 114v.5" stroke="#e9f5f7" strokeWidth="4" fill="none" strokeLinecap="round" /></svg>;
  const { style, hair, skin, later } = faceOf(look ?? pick(name, 60));
  return <svg viewBox="0 0 120 120" aria-hidden="true"><Head suit={later ? masks[(hair + skin) % 5] : suits[pick(name, suits.length)]} style={style} hair={(style === 6 ? hoods : hairs)[hair]} skin={skins[skin]} /></svg>;
}
// The same person, but swimming: a dark wetsuit with a little colour, a vest, a tank and its hoses.
const wetsuits = [["#18222a", "#3b4d58"], ["#1c2230", "#414e68"], ["#22282d", "#4b565d"], ["#152a33", "#37535f"]];
const accents = ["#5d8fb0", "#b8584a", "#8b979d", "#5f9a8c", "#c2a24c", "#8a77a8"], fins = ["#262e34", "#3f6f94", "#c9b04e", "#8f9a9f", "#a34d42", "#2f7a78"];
const Limb = ({ d, width, suit }: { d: string; width: number; suit: string[] }) => <><path d={d} stroke={suit[0]} strokeWidth={width} /><path d={d} stroke={suit[1]} strokeWidth={width * 0.2} transform={`translate(0 ${-width * 0.24})`} opacity=".75" /></>;
export function Swimmer({ name, look, ...size }: { name: string; look?: number; width?: number; height?: number }) {
  const { style, hair, skin } = faceOf(look ?? pick(name, 60)), own = pick(name, 60) + (look ?? 0);
  const suit = wetsuits[own % 4], accent = accents[own % 6], fin = fins[(own + hair) % 6], face = skins[skin], top = style === 6 ? suit[0] : hairs[hair];
  return (
    <svg {...size} className="swimmer" viewBox="0 -8 230 100" aria-hidden="true">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M47 60L38 63" stroke="#0d1318" strokeWidth="9" /><path d="M42 57Q24 57 5 66q-3 5 3 8 20-1 36-7z" fill={fin} /><path d="M38 61Q24 63 9 69" stroke="#000" strokeOpacity=".28" strokeWidth="1.500" />
        <Limb d="M112 55L82 64 50 60" width={13} suit={suit} />
        <path d="M44 42L35 40" stroke="#0d1318" strokeWidth="9.500" /><path d="M40 35Q22 27 3 27q-4 4 0 8 18 9 36 11z" fill={fin} /><path d="M36 40Q20 35 6 31M37 43Q24 41 12 36" stroke="#000" strokeOpacity=".28" strokeWidth="1.500" />
        <Limb d="M114 51L80 57 47 43" width={14.5} suit={suit} />
        <path d="M108 45.500L84 50" stroke={accent} strokeWidth="2.200" />
        <path d="M106 50Q108 39 124 37L160 36Q174 37 176 45 175 56 162 60L126 63Q108 62 106 50z" fill={suit[0]} /><path d="M112 59Q130 63 160 58" stroke={suit[1]} strokeWidth="1.500" opacity=".5" />
        <path d="M112 21H158q7 0 8 7-1 7-8 7H112q-8-1-8-7t8-7z" fill="#b9c3c7" /><path d="M112 21H158q5 0 7 4H106q2-4 6-4z" fill="#e6ecee" /><path d="M112 35q-8-1-8-7t8-7h4v14z" fill="#3a454b" /><path d="M126 21v14M148 21v14" stroke="#1a2329" strokeWidth="3.500" />
        <path d="M166 28h6" stroke="#8d999e" strokeWidth="5" /><path d="M171 24v8" stroke="#59656b" strokeWidth="4" />
        <path d="M118 38Q124 33 136 34L160 35Q168 37 167 46 164 57 156 60L128 64Q118 62 117 50z" fill="#2c363d" /><path d="M120 41Q128 36 160 37" stroke="#56646c" strokeWidth="1.600" /><path d="M126 47l18-2 2 12-17 3z" fill="#222b31" stroke="#46545c" strokeWidth="1" /><path d="M150 36L157 60M121 50L117 60" stroke="#11181d" strokeWidth="3" /><path d="M152 44l5-1" stroke="#9aa6ab" strokeWidth="2.500" />
        <path d="M171 32Q152 44 146 62T132 74" stroke="#11181d" strokeWidth="2.200" /><path d="M129 72l7 1-2 8-7-2z" fill="#1a2329" stroke="#7d898e" strokeWidth="1" />
        <Limb d="M163 49L158 66 176 71" width={9.5} suit={suit} /><path d="M160.500 52L156 65" stroke={accent} strokeWidth="1.800" /><path d="M179 71.500l8 1" stroke={face} strokeWidth="6.500" />
        <path d="M171 45L184 42" stroke={style === 6 ? suit[0] : face} strokeWidth="11" /><path d="M169 45h5" stroke={suit[0]} strokeWidth="14" />
        {[1, 4, 5].includes(style) && <path d={style === 5 ? "M182 27q-11 8-8 22 6 1 10-3z" : "M183 27Q168 27 156 33q7 1 10 3-6 1-9 5 14 2 26-3z"} fill={top} />}
        <ellipse cx="191" cy="37.500" rx="11" ry="12.500" fill={face} />
        {style === 6 ? <path d="M196 26q-17-4-18 12 0 13 12 14l5-1q-8-6-6-14 1-7 7-11z" fill={top} /> : <path d="M181 43q-5-19 11-19 8 0 10 7-7-2-12 1-4 5-4 11z" fill={top} />}
        {style === 2 && <circle cx="183" cy="24" r="5" fill={top} />}{style === 3 && <path d="M179 40q-4-5 0-8 0-7 7-8 5-4 9 0 6 0 6 6-7-1-12 2-3 4-3 9z" fill={top} />}
        <path d="M181 36L196 35.500" stroke="#10171c" strokeWidth="2.600" /><path d="M193 30q9-2 12 1 1 5 0 9-7 3-11 1-3-5-1-11z" fill="#10171c" /><path d="M196 32q5-1 7 0 .6 3 0 6-4 2-7 1-1-3 0-7z" fill="#a9d3de" /><path d="M197.500 33.500l3-.6" stroke="#fff" strokeWidth="1.200" />
        <path d="M172 30Q190 60 201 48" stroke="#11181d" strokeWidth="2.600" /><path d="M198 43.500h7q2 3 0 7h-7z" fill="#1a2329" /><circle cx="204" cy="47" r="2.600" fill="#7f8c92" />
        <g stroke="#e9f8fb" strokeWidth="1.200" opacity=".7"><circle cx="203" cy="25" r="2.600" /><circle cx="207" cy="16" r="4" /><circle cx="201" cy="9" r="2.200" /><circle cx="209" cy="4" r="4.800" /><circle cx="203" cy="-3" r="2.500" /></g>
      </g>
    </svg>
  );
}
