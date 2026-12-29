import { useId } from "react";
import type { Dive, Group } from "../dives";

// The stamp you get for a group: its name, the year, and where it was.
const inks = ["#ffab8f", "#8fe6dc", "#cdbcff", "#ff9db0", "#a9d6ff"];
export function Stamp({ group, dives }: { group: Group; dives: Dive[] }) {
  const id = useId();
  if (!dives.length) return null;
  const name = group.name.replace(/\s*\b(19|20)\d\d\b\s*/g, " ").trim() || group.name;
  const land = (group.area || dives[0].area).split(",").pop()!.trim().replace(new RegExp(`^${name.replace(/\W/g, ".")}$`, "i"), "");
  const ink = inks[[...group.id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % inks.length];
  const size = Math.min(12.5, (185 / name.length - 1) / 0.72);
  return (
    <svg className="stamp" viewBox="0 0 120 120" style={{ color: ink }} role="img" aria-label={`Stamp of ${group.name}`}>
      <path id={id} d="M60 101a41 41 0 1 1 0-82a41 41 0 1 1 0 82" fill="none" />
      <g fill="none" stroke="currentColor"><circle cx="60" cy="60" r="56" strokeWidth="2.6" /><circle cx="60" cy="60" r="33" strokeWidth="1.6" /><path d="M34 95q6.5-6 13 0t13 0 13 0 13 0" strokeWidth="2.2" /></g>
      <g fill="currentColor" textAnchor="middle" fontWeight="800"><text fontSize={size} letterSpacing={name.length < 13 ? 2 : 1}><textPath href={`#${id}`} startOffset="50%">{name.toUpperCase()}</textPath></text><text x="60" y={land ? 58 : 66} fontSize="16">{dives[0].date.slice(0, 4)}</text>{land && <text x="60" y="73" fontSize={Math.min(8.8, 78 / land.length)}>{land.toUpperCase()}</text>}</g>
    </svg>
  );
}

// The stamp of a place you dived at, with how often. Like in a passport, the next place gets another shape and ink.
const edges = [
  <><circle cx="60" cy="60" r="56" strokeWidth="2.6" /><circle cx="60" cy="60" r="50" strokeWidth="1.2" /></>,
  <><rect x="4" y="13" width="112" height="94" rx="13" strokeWidth="2.6" /><rect x="10" y="19" width="100" height="82" rx="8" strokeWidth="1.2" /></>,
  <><path d="M37 4H83L116 37V83L83 116H37L4 83V37Z" strokeWidth="2.6" strokeLinejoin="round" /><path d="M39.5 10H80.500L110 39.500V80.500L80.5 110H39.500L10 80.500V39.500Z" strokeWidth="1.2" strokeLinejoin="round" /></>,
  <><circle cx="60" cy="60" r="55" strokeWidth="4.5" strokeDasharray="0 8.64" strokeLinecap="round" /><circle cx="60" cy="60" r="49" strokeWidth="2.2" /></>,
];
export function PlaceStamp({ area, count, index }: { area: string; count: number; index: number }) {
  const [name, ...rest] = area.split(",").map((part) => part.trim()).filter(Boolean);
  const land = rest.at(-1);
  return (
    <svg className="place-stamp" viewBox="0 0 120 120" style={{ color: inks[index % inks.length] }} aria-hidden="true">
      <g fill="none" stroke="currentColor">{edges[index % edges.length]}<path d="M40 95q5-4.5 10 0t10 0 10 0 10 0" strokeWidth="2" /></g>
      <g fill="currentColor" textAnchor="middle" fontWeight="800">
        <text x="60" y={land ? 36 : 40} fontSize={Math.min(14, (index % edges.length % 3 ? 88 : 78) / (name.length * 0.74))} letterSpacing=".6">{name.toUpperCase()}</text>
        {land && <text x="60" y="46" fontSize={Math.min(8.5, 80 / (land.length * 0.78))} letterSpacing=".6">{land.toUpperCase()}</text>}
        <text x="60" y="73" fontSize="29">{count}</text><text x="60" y="85" fontSize="9.5" letterSpacing="1">{count === 1 ? "DIVE" : "DIVES"}</text>
      </g>
    </svg>
  );
}
