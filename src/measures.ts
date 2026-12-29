// Turns what the facts say about size and depth into numbers to draw with.
// Without a number in the text there is none here either: then the drawing leaves it open.
const number = (text: string) => Number(text.replace(/,/g, ""));

// The biggest size named, in centimetres. For a card about hundreds of kinds one size says nothing.
export function sizeOf({ size, kind }: { size: string; kind: string }) {
  if (/^About [\d,]+ kinds/.test(kind)) return undefined;
  if (/sesame/.test(size)) return 0.2;
  const [, value, unit] = [...size.matchAll(/([\d.,]+)\s(mm|cm|m)\b/g)].at(-1) || [];
  return value ? number(value) * (unit === "mm" ? 0.1 : unit === "cm" ? 1 : 100) : undefined;
}

// From where to where it lives, in metres.
export function rangeOf(depth: string): { from: number; to: number } | undefined {
  const [, from, to] = depth.match(/([\d,]+) to ([\d,]+)\sm/) || [];
  if (to) return { from: number(from), to: number(to) };
  const [, end] = depth.match(/([\d,]+)\sm/) || [];
  if (end && /above|shore|tide/.test(depth)) return { from: 0, to: number(end) };
  return /shore to deep/.test(depth) ? { from: 0, to: 11000 } : undefined;
}

// How far down the drawing goes. Most divers stay above 40 metres; only for an animal of the deep it goes further.
export const deepest = (range: ReturnType<typeof rangeOf>, dives: number[]) => (range && range.from >= 40 ? range.to : Math.max(40, ...dives.map((depth) => Math.ceil(depth / 10) * 10)));
