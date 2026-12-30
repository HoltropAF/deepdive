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
  <path d="M22 120q2-38 38-38t38 38z" fill="#17303a" /><path d="M42 90q18 12 36 0l4 30H38z" fill={suit} /><rect x="12" y="78" width="16" height="42" rx="8" fill="#d8e3e6" />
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
// The same person, but swimming.
export function Swimmer({ name, look }: { name: string; look?: number }) {
  const { style, hair, skin, later } = faceOf(look ?? pick(name, 60)), own = pick(name, suits.length);
  const [suit, fin, face, top] = [later ? masks[(hair + skin) % 5] : suits[own], suits[(own + 2) % suits.length], skins[skin], (style === 6 ? hoods : hairs)[hair]];
  return <svg className="swimmer" viewBox="0 -8 230 100" aria-hidden="true"><path d="M70 50Q44 44 26 52" stroke="#0f252c" strokeWidth="12" strokeLinecap="round" fill="none" /><path d="M72 56Q48 62 32 74" stroke="#1a3640" strokeWidth="13" strokeLinecap="round" fill="none" /><path d="M29 45Q12 44 0 34q-1 14 8 21 12 6 22 3zM37 69Q20 72 6 86q14 6 26 0 9-5 12-10z" fill={fin} /><path d="M62 52Q74 36 108 34q34-2 46 6 7 8-2 17-20 11-52 9-30-2-38-14z" fill="#17323b" /><path d="M104 35q32-3 48 5 7 8-2 16-10 6-24 8-14-14-22-29z" fill={suit} /><path d="M84 20q0-7 8-7h48q9 0 9 8t-9 8H92q-8 0-8-9z" fill="#dfe6e6" /><path d="M84 20q0-7 8-7h6v16h-6q-8 0-8-9z" fill="#b8c4c6" /><path d="M149 21h8" stroke="#8b979b" strokeWidth="5" /><path d="M112 29v7M134 29v8" stroke="#0f252c" strokeWidth="5" /><path d="M140 52q2 16 24 22" stroke={suit} strokeWidth="11" fill="none" strokeLinecap="round" /><path d="M160 73l12 3" stroke={face} strokeWidth="8" strokeLinecap="round" /><path d="M156 38l12 2-2 14-14-1z" fill={style === 6 ? top : face} /><ellipse cx="177" cy="39" rx="17" ry="18" fill={face} /><path d="M160 46q-7-28 18-28 14 0 17 13-12-5-20 2-6 6-5 15z" fill={top} />{style === 6 && <path d="M160 40q0 20 18 18l-4-24z" fill={top} />}{style === 7 && <path d="M172 50q8 5 18 4-2 9-13 6z" fill={top} />}{style === 2 && <circle cx="166" cy="17" r="7" fill={top} />}{[1, 4, 5].includes(style) && <path d="M162 32q-20-2-34 8 8 5 18 2-6 6-4 9 14-2 21-8z" fill={top} />}<path d="M178 30q12-3 18 0 3 7 0 13-9 4-17 1-4-7-1-14z" fill="#17323b" /><path d="M182 33q8-2 12 0 1 4 0 7-7 2-12 1-2-4 0-8z" fill="#a9dbe6" /><path d="M161 36l18 1" stroke="#17323b" strokeWidth="4" /><path d="M188 48h9v8h-9z" fill="#17323b" /><path d="M190 55Q172 70 157 26" stroke="#17323b" strokeWidth="3.500" fill="none" /><g fill="none" stroke="#e6f6f9" strokeWidth="1.600" opacity=".75"><circle cx="203" cy="38" r="4" /><circle cx="198" cy="20" r="6" /><circle cx="209" cy="9" r="3.500" /><circle cx="197" cy="0" r="7" /></g></svg>;
}
