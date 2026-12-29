// Which animals get a bubble in Stats, and where the bubbles go.
import { times, type Met } from "./dives";

export const WIDE = 306;
const GAP = 5, MOST = 8;

// The ones you met more than once, or else simply the first few.
export const favourites = (animals: Met[]) => {
  const again = animals.filter((one) => times(one) > 1);
  return (again.length > 2 ? again : animals.slice(0, 5)).slice(0, MOST);
};

// Every bubble floats up until it touches another one. The surface of a bubble follows the number of dives,
// but a name always has to fit in it.
export function rise(counts: number[]) {
  const most = Math.max(...counts);
  const placed: Array<{ x: number; y: number; r: number }> = [];
  for (const count of counts) {
    const r = Math.max(39, (most > 1 ? 62 : 46) * Math.sqrt(count / most));
    let best = { x: r, y: Infinity };
    for (let x = r; x <= WIDE - r; x += 3) {
      const y = placed.reduce((low, one) => {
        const gap = r + one.r + GAP, away = Math.abs(x - one.x);
        return away < gap ? Math.max(low, one.y + Math.sqrt(gap * gap - away * away)) : low;
      }, r);
      if (y < best.y - 0.5) best = { x, y };
    }
    placed.push({ ...best, r });
  }
  const left = Math.min(...placed.map((one) => one.x - one.r)), right = Math.max(...placed.map((one) => one.x + one.r));
  return { high: Math.max(...placed.map((one) => one.y + one.r)), bubbles: placed.map((one) => ({ ...one, x: one.x + (WIDE - right - left) / 2 })) };
}
