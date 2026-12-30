// The two drawings of water: one dive as a line, and the dives of a group next to each other.
import { stopsMade, wayUp } from "../ascent";
import { titleOf, type Dive } from "../dives";

// The line goes as deep as the dive did, with 30 metres as the bottom. When you were where is not known, so its shape is a sketch.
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
  // Only the stops that were less deep than the dive itself.
  const stops = stopsMade(dive).filter((one) => one.depth < depth - 1).map((one) => ({ ...one, height: at(Math.min(0.85, one.depth / depth)) }));
  const curves: Curve[] = [[30, top, 34, at(0.4), 60, at(0.67)], [84, at(0.92), 110, bottom, 150, bottom], ...(stops.length ? wayUp([170 - Math.min(20, stops.length * 7), bottom], [320, top], stops.map((one) => one.height)) : [[206, bottom, 232, at(0.75), 256, at(0.45)], [276, at(0.18), 290, top, 320, top]] as Curve[])];
  const path = `M0 ${top}${curves.map((curve) => `C${curve.join(" ")}`).join("")}`;
  const animals = dive.animals.map((name, index) => ({ name, index })).sort((a, b) => often(a.name) - often(b.name) || a.index - b.index).slice(0, 3).sort((a, b) => a.index - b.index).map(({ name }) => name);
  const spots = animals.length === 1 ? [150] : animals.length === 2 ? [104, 206] : [72, 150, 226];
  return { path, curves, bottom, animals, spots, depth };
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
