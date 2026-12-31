// The plate of an animal: what you recognise it by, where that is on its drawing, its place in the classification and roughly where it lives.
import table from "./plates.json";

// `at` is a point on the drawing, from 0 to 100, to the right and down. Boxes of a range are west, south, east, north.
import { aboutOwn } from "./kinds";
export type Mark = { at: [number, number]; name: string; why: string };
export type Plate = { phylum: string; class: string; order: string; author: string; eats: string; like: string; marks: Mark[]; range: Array<[number, number, number, number]> };
export const plates = new Map(Object.entries(table as unknown as Record<string, Plate>).map(([name, plate]) => [name.toLowerCase(), plate]));
export const plateOf = (name: string): Plate | undefined => {
  const own = aboutOwn(name);
  return plates.get(name.toLowerCase()) || (own && { phylum: own.phylum || "", class: own.class || "", order: own.order || "", author: "", eats: own.eats || "", like: own.like || "", marks: [], range: [] });
};

// Where the numbers go: around the animal, each in the direction of what it points at, and never too close together.
export const PLATE = { wide: 340, high: 250, left: 57, top: 6, side: 226 };
export type Pointer = { x: number; y: number; toX: number; toY: number };
export function pointers(marks: Mark[]): Pointer[] {
  const { wide, high, left, top, side } = PLATE;
  const spots = marks.map(({ at }, index) => {
    const [toX, toY] = [left + (at[0] / 100) * side, top + (at[1] / 100) * side];
    return { index, toX, toY, angle: Math.atan2((toY - high / 2) / high, (toX - wide / 2) / wide) };
  }).sort((a, b) => a.angle - b.angle);
  const gap = Math.min(0.8, (Math.PI * 2) / Math.max(1, spots.length) - 0.2);
  for (let turn = 0; turn < 40; turn++) for (let one = 0; one < spots.length && spots.length > 1; one++) {
    const [a, b] = [spots[one], spots[(one + 1) % spots.length]];
    const between = b.angle - a.angle + (one === spots.length - 1 ? Math.PI * 2 : 0);
    if (between < gap) { a.angle -= (gap - between) / 2; b.angle += (gap - between) / 2; }
  }
  const placed: Pointer[] = [];
  for (const { index, toX, toY, angle } of spots) placed[index] = { toX, toY, x: Math.round(wide / 2 + Math.cos(angle) * (wide / 2 - 16)), y: Math.round(high / 2 + Math.sin(angle) * (high / 2 - 16)) };
  return placed;
}
