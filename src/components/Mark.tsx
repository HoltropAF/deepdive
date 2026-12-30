// What stands on a badge or a medal: a calm icon, or the animal when it is about that one. And the buoys of your level.
import { levels, type levelOf } from "../badges";
import { Animal } from "./Bits";
import { Icon, type IconName } from "./Icon";

export const Mark = ({ of }: { of: string }) => {
  const [kind, name] = of.split(":");
  if (kind === "icon") return <span className="animal mark" aria-hidden="true"><Icon name={name as IconName} size={34} /></span>;
  return kind === "buoy" ? <span className="animal mark buoy" aria-hidden="true">{name}</span> : <Animal name={of} />;
};

const spots = [[24, 20], [88, 33], [146, 62], [222, 84], [294, 97], [360, 108]] as const;
// A smooth rope from one buoy to the next.
const rope = (index: number) => {
  const [before, a, b, after] = [spots[Math.max(0, index - 1)], spots[index], spots[index + 1], spots[Math.min(spots.length - 1, index + 2)]];
  return `M${a[0]} ${a[1]}C${a[0] + (b[0] - before[0]) / 6} ${a[1] + (b[1] - before[1]) / 6} ${b[0] - (after[0] - a[0]) / 6} ${b[1] - (after[1] - a[1]) / 6} ${b[0]} ${b[1]}`;
};
export function Buoys({ level }: { level: ReturnType<typeof levelOf> }) {
  const { at, left, part } = level;
  return (
    <div className="buoys">
      <svg viewBox="0 0 384 130" aria-hidden="true">
        {spots.slice(1).map((_, index) => <path key={index} d={rope(index)} className="buoy-line" />)}
        {spots.slice(1).map((_, index) => index <= at && <path key={index} d={rope(index)} className="buoy-line done" pathLength="1" strokeDasharray={index < at ? undefined : `${part} 1`} />)}
        {spots.map(([x, y], index) => <g key={index} className={index === at ? "now" : index < at ? "had" : ""}><circle cx={x} cy={y} r={index === at ? 17 : 11} /><text x={x} y={y + (index === at ? 6 : 4)} fontSize={index === at ? 17 : 12}>{index + 1}</text></g>)}
      </svg>
      <div><h2>Level {at + 1}</h2><small>{left ? `${left} more to the next buoy` : `You are at the last of the ${levels.length} buoys`}</small></div>
    </div>
  );
}
