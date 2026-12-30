// A picture of a trip or a dive: a place that fits what happened there, with the animals you met swimming in it.
import { useId } from "react";
import { isLight, pictureOf } from "../wildlife";
import type { Place } from "./places";
import { Pier, Reef, Sand, Wreck } from "./small";

const spots = [[52, 20, 25], [12, 40, 14], [80, 62, 13]];
export function Scene({ place, lights = false, animals = [], tall, crop = "0 0 384 714", children, className = "" }: { place: Place; crop?: string; tall?: React.ReactNode; lights?: boolean; animals?: string[]; children?: React.ReactNode; className?: string }) {
  const id = useId();
  const pictures = [...new Set(animals.filter((name) => !isLight(name)).map(pictureOf).filter(Boolean))].slice(0, 3);
  return (
    <div className={`scene ${place} ${tall ? "tall" : ""} ${className}`}>
      <svg viewBox={tall ? crop : "0 0 328 210"} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <linearGradient id={id} x2="0" y2="1"><stop className="s1" /><stop offset=".5" className="s2" /><stop offset="1" className="s3" /></linearGradient>
        <path d={tall ? "M0 0H384V714H0z" : "M0 0H328V210H0z"} fill={`url(#${id})`} />
        {tall ? <><path className="beams" d="M70 -20L-40 620H70L128 -20ZM196 -20L170 660H290L250 -20ZM318 -20L380 560H470L356 -20Z" />{tall}</> : <>{place !== "night" && <path className="beams" d="M58 -10L-20 220H56L92 -10ZM150 -10L128 220H196L182 -10ZM236 -10L282 220H350L268 -10Z" />}
        {place === "wreck" ? <Wreck /> : place === "sand" ? <Sand /> : place === "reef" ? <Reef /> : <Pier lights={lights} />}</>}
      </svg>
      {pictures.map((picture, index) => <img src={picture} alt="" key={picture} style={{ left: `${spots[index][0]}%`, top: `${spots[index][1]}%`, width: `${spots[index][2]}%`, animationDelay: `${index * -1.7}s` }} />)}
      {children}
    </div>
  );
}
