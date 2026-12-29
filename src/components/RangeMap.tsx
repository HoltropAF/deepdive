// The world with the seas an animal lives in, and where you met it.
import { useId } from "react";
import world from "../assets/world.txt?raw";
import { spotOf } from "../atlas";
import type { Plate } from "../plates";
import type { Log } from "../useLog";
import type { Dive } from "../dives";

const x = (lon: number) => (lon + 180) * 10, y = (lat: number) => (84 - lat) * 10;
export function RangeMap({ range, dives, log }: { range: Plate["range"]; dives: Dive[]; log: Log }) {
  const id = useId();
  const spots = dives.flatMap((dive) => { const spot = spotOf(dive, log.groups.find((group) => group.id === dive.group)?.name); return spot ? [`${Math.round(spot.lon)} ${Math.round(spot.lat)}`] : []; });
  return (
    <svg className="range" viewBox="0 40 3600 1340" aria-hidden="true">
      <filter id={id} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="22" /></filter>
      <g filter={`url(#${id})`} className="lives-here">{range.map(([west, south, east, north]) => <rect key={`${west} ${south} ${east}`} x={x(west) - (west <= -180 ? 80 : 0)} y={y(north)} width={(east - west) * 10 + (west <= -180 ? 80 : 0) + (east >= 180 ? 80 : 0)} height={(north - south) * 10} />)}</g>
      <path d={world} fillRule="evenodd" className="land" />
      {[...new Set(spots)].map((spot) => { const [lon, lat] = spot.split(" ").map(Number); return <circle key={spot} cx={x(lon)} cy={y(lat)} r="48" className="mine" />; })}
    </svg>
  );
}
