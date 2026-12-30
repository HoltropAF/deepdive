// The way back up: the stops you made, deepest first. After a deep dive there can be more than one.
import type { Dive } from "./dives";

export type Halt = { depth?: number; minutes?: number };
export const MOST_STOPS = 6;
export function cleanStops(raw: unknown): Halt[] {
  const number = (value: unknown, most: number) => { const found = Number(String(value ?? "").replace(",", ".")); return found > 0 && found <= most ? Math.round(found * 10) / 10 : undefined; };
  return (Array.isArray(raw) ? raw : []).filter((one) => one && typeof one === "object").map((one) => ({ depth: number(one.depth, 200), minutes: number(one.minutes, 300) }))
    .filter((one) => one.depth || one.minutes).slice(0, MOST_STOPS).map(({ depth, minutes }) => ({ ...(depth && { depth }), ...(minutes && { minutes }) }));
}
// A stop without a depth is the usual one, at five metres.
export const stopsMade = (dive: Pick<Dive, "stop" | "stops">) => (dive.stop ? (dive.stops?.length ? dive.stops : [{} as Halt]).map((one) => ({ depth: one.depth ?? 5, minutes: one.minutes })).sort((a, b) => b.depth - a.depth) : []);
export const spellStop = ({ depth, minutes }: Halt) => [depth && `${depth} m`, minutes && `${minutes} min`].filter(Boolean).join(", ");

type Curve = [x1: number, y1: number, x2: number, y2: number, x: number, y: number];
// The line from the bottom to the surface, with a flat step at every stop. `at` gives the height of a part of the depth.
export function wayUp([fromX, fromY]: [number, number], [toX, toY]: [number, number], stops: number[]): Curve[] {
  const last = toX - (toX - fromX) * 0.09, step = (last - fromX) / (stops.length + 0.35);
  const curves: Curve[] = [];
  let [x, y] = [fromX, fromY];
  stops.forEach((height, index) => {
    const flat = fromX + step * (index + 0.75), end = fromX + step * (index + 1.3);
    curves.push([x + (flat - x) * 0.5, y, flat - (flat - x) * 0.4, height, flat, height], [flat + step * 0.15, height, end - step * 0.15, height, end, height]);
    [x, y] = [end, height];
  });
  curves.push([x + (toX - x) * 0.55, y, toX - (toX - x) * 0.5, toY, toX, toY]);
  return curves;
}
