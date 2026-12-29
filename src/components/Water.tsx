// The two drawings of water: one dive as a line, and the dives of a group next to each other.
import { titleOf, type Dive } from "../dives";
import { isLight } from "../wildlife";
import { Animal } from "./Bits";

// The line goes as deep as the dive did, with 30 metres as the bottom. When you were where is not known, so its shape is a sketch.
// Ostracods write strings of blue lights in the dark.
const strings = [[74, 22, 6], [104, 30, 9], [138, 20, 7], [205, 34, 8], [228, 22, 5]];
type Curve = [x1: number, y1: number, x2: number, y2: number, x: number, y: number];
export const heightAt = (curves: Curve[], x: number) => {
  let [fromX, fromY] = [0, curves[0][1]];
  for (const [x1, y1, x2, y2, toX, toY] of curves) {
    if (x <= toX) for (let t = 0; t <= 1; t += 0.02) { const u = 1 - t; if (u * u * u * fromX + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * toX >= x) return u * u * u * fromY + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * toY; }
    [fromX, fromY] = [toX, toY];
  }
  return fromY;
};

// The three animals that made this dive special hang on the line: those you met on the fewest dives.
export function lineOf(dive: Dive, often: (name: string) => number) {
  const depth = dive.depth ?? 12;
  const top = 14;
  const bottom = 62 + 68 * Math.min(1, depth / 30);
  const at = (part: number) => Math.round((top + (bottom - top) * part) * 10) / 10;
  const stop = dive.stop && depth > 6 ? Math.min(0.5, 5 / depth) : 0;
  const up = Math.max(0.6, stop + 0.18);
  const curves: Curve[] = [[30, top, 34, at(0.4), 60, at(0.67)], [84, at(0.92), 110, bottom, 150, bottom], ...((stop
    ? [[200, bottom, 214, at(Math.max(0.8, up + 0.1)), 240, at(up)], [256, at((up + stop) / 2), 262, at(stop), 276, at(stop)], [282, at(stop), 290, at(stop), 296, at(stop)], [304, at(stop), 306, top, 320, top]]
    : [[206, bottom, 232, at(0.75), 256, at(0.45)], [276, at(0.18), 290, top, 320, top]]) as Curve[])];
  const path = `M0 ${top}${curves.map((curve) => `C${curve.join(" ")}`).join("")}`;
  const animals = dive.animals.map((name, index) => ({ name, index })).sort((a, b) => often(a.name) - often(b.name) || a.index - b.index).slice(0, 3).sort((a, b) => a.index - b.index).map(({ name }) => name);
  const spots = animals.length === 1 ? [150] : animals.length === 2 ? [104, 206] : [72, 150, 226];
  return { path, curves, bottom, animals, spots, stop, stopAt: at(stop), depth };
}
export function Profile({ dive, often, choose }: { dive: Dive; often: (name: string) => number; choose: (name: string) => void }) {
  const { path: line, curves, bottom, animals, spots, stop, stopAt } = lineOf(dive, often);
  const lights = dive.animals.some(isLight);
  const height = bottom + (animals.length ? 42 : 26);
  return (
    <div className="profile" role="group" aria-label={`${dive.depth === undefined ? "A drawing of the dive" : `Down to ${dive.depth} metres`}${stop ? ", with a safety stop" : ""}`}>
      <svg viewBox={`0 0 320 ${height}`} aria-hidden="true"><path d={`${line}V${height}H0z`} className="under" /><path d={line} className="line" pathLength={1} />{lights && strings.map(([x, y, count], one) => Array.from({ length: count }, (_, index) => <circle key={`${x}-${index}`} className="light" cx={x + Math.sin(index) * 1.5} cy={y + index * (6.5 - index * 0.25)} r={1.7 - index * 0.1} style={{ animationDelay: `${one * 0.7 + index * 0.16}s` }} />))}</svg>
      {dive.depth !== undefined && <b style={{ left: "47%", top: `${((bottom + (animals.length ? 22 : 5)) / height) * 100}%` }}>{dive.depth} m</b>}
      {stop > 0 && <b className="stop" style={{ top: `${((stopAt + 5) / height) * 100}%` }}>safety stop</b>}
      {animals.map((name, index) => <button type="button" className="bead" key={name} aria-label={name} onClick={() => choose(name)} style={{ "--when": `${0.25 + (spots[index] / 320) * 1.35}s`, left: `${spots[index] / 3.2}%`, top: `${(heightAt(curves, spots[index]) / height) * 100}%` } as React.CSSProperties}><Animal name={name} /></button>)}
    </div>
  );
}

// The dives of a group, the first on the left, each hanging down as far as it went.
export function Stairs({ dives, numbers, open }: { dives: Dive[]; numbers?: boolean; open: (dive: Dive) => void }) {
  const list = dives.map((dive, index) => ({ dive, index })).filter(({ dive }) => dive.depth).slice(-10);
  if (!list.length) return null;
  const most = Math.max(...list.map(({ dive }) => dive.depth!));
  return (
    <div className={`stairs ${list.length > 6 ? "many" : ""}`}>{list.map(({ dive, index }) => (
      <button type="button" key={dive.id} onClick={() => open(dive)} aria-label={`Dive ${index + 1}, ${titleOf(dive)}: ${dive.depth} metres`}>
        <i style={{ height: `${Math.max(4, (dive.depth! / most) * 88)}px` }} /><b>{dive.depth}{list.length > 6 ? "" : " m"}</b>{numbers && list.length < 7 && <small>dive {index + 1}</small>}
      </button>
    ))}</div>
  );
}
