// The drawings of the Library: a dive shop for every school, and a diver for every buddy.
import { isGroup, isStranger } from "../cards";
import { plain } from "../names";

const pick = (name: string, many: number) => [...plain(name)].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7) % many;
const shops = [["#e2654f", "#f4ede3"], ["#4c93a3", "#dfeef0"], ["#b98cc4", "#f4e6ec"], ["#5f9a7a", "#e8efe2"], ["#d98a5f", "#f6e9e0"], ["#5d78b0", "#e4e9f3"]];
export function Shopfront({ name }: { name: string }) {
  const [awning, wall] = shops[pick(name, shops.length)];
  return <svg viewBox="0 0 160 124" aria-hidden="true"><path d="M0 112Q40 102 80 110T160 106V124H0z" fill="#e9d9bd" /><path d="M20 44H140V113H20z" fill={wall} /><path d="M20 62H140M20 80H140M20 98H140" stroke="#02141a" strokeOpacity=".1" strokeWidth="1.500" /><path d="M92 62h30v51H92z" fill="#17404c" /><circle cx="98" cy="88" r="2" fill="#e9d9bd" /><path d="M34 62h44v28H34z" fill="#8fd6e2" /><path d="M56 62v28M34 76h44" stroke="#fff" strokeWidth="2.500" />{[0, 1, 2, 3, 4, 5, 6].map((one) => <path key={one} d={`M${14 + one * 18.9} 34h18.900v14a9.400 8 0 0 1-18.900 0z`} fill={one % 2 ? "#fdf3e4" : awning} />)}<path d="M10 28H150V36H10z" fill="#8a5a3c" /><path d="M128 28V4" stroke="#8b939a" strokeWidth="3" /><path d="M128 4h22v14h-22z" fill="#e2503f" /><path d="M128 4l22 14" stroke="#fff" strokeWidth="4" /></svg>;
}

const suits = ["#e2654f", "#4c93a3", "#b98cc4", "#5f9a7a", "#d98a5f", "#5d78b0"], skins = ["#f0c6a2", "#d9a07a", "#a86f4c", "#7a4c34"], hairs = ["#4a3126", "#1f1a1c", "#a5643a", "#c99a62", "#8d8f94"];
const styles = [
  <path key="short" d="M29 50Q26 16 60 15t31 35Q84 30 60 30T29 50z" />,
  <path key="long" d="M29 48Q24 14 60 14t31 34l4 44q-10 4-14-2l2-40Q80 30 60 30T37 50l2 40q-4 6-14 2z" />,
  <path key="bun" d="M29 48Q26 18 60 18t31 30Q84 32 60 32T29 48zM48 12a12 11 0 0 1 24 0a12 11 0 0 1-24 0z" />,
  <path key="curly" d="M27 52q-8-8 0-15-2-11 9-12 4-11 15-8 9-8 18 0 11-3 15 8 11 1 9 12 8 7 0 15Q88 32 60 32T27 52z" />,
];
export const LOOKS = 60;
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
  const own = look ?? pick(name, LOOKS);
  return <svg viewBox="0 0 120 120" aria-hidden="true"><Head suit={suits[pick(name, suits.length)]} style={own % 4} hair={hairs[own % 5]} skin={skins[Math.floor(own / 4) % 4]} /></svg>;
}
export const lookOfName = (name: string) => pick(name, LOOKS);
