// The dive watch in Stats. It goes to the next screen by itself, or right away when you tap it; the coloured part of the ring is the minutes of your last dive.
import { useEffect, useState } from "react";
import { spellTime, today } from "../dives";
import { moves } from "../settings";
import type { Log } from "../useLog";

const at = (radius: number, minute: number) => `${(180 + radius * Math.sin((minute * Math.PI) / 30)).toFixed(1)} ${(180 - radius * Math.cos((minute * Math.PI) / 30)).toFixed(1)}`;

const SCREENS = 4;
export function Watch({ log }: { log: Log }) {
  const [screen, setScreen] = useState(0);
  // Every screen gets its full time, also the one you tapped to. Whoever asked for calm turns the screens by hand.
  useEffect(() => {
    if (!moves()) return;
    const timer = window.setTimeout(() => setScreen((now) => (now + 1) % SCREENS), 4000);
    return () => window.clearTimeout(timer);
  }, [screen]);
  const { dives, animals, profile } = log;
  const [last] = dives;
  const days = Math.max(0, Math.round((Date.parse(today()) - Date.parse(last.date)) / 864e5));
  const total = dives.reduce((sum, dive) => sum + (dive.minutes || 0), 0);
  const ring = Math.min(58, last.minutes || 0);
  const screens: Array<[over: string, number: string | number, unit: string, under: string, below?: string]> = [
    ["On the surface for", days, "", days === 1 ? "day" : "days"],
    ["Last dive", last.depth ?? "–", last.depth === undefined ? "" : "m", last.minutes ? spellTime(last.minutes) : ""],
    ["Dives", dives.length + profile.before, "", total ? spellTime(total) : "", total ? "under water" : ""],
    ["Animals", animals.length, "", animals.length === 1 ? "kind" : "kinds"],
  ];
  const [over, number, unit, under, below = ""] = screens[screen];
  return (
    <button type="button" className="watch" onClick={() => setScreen((screen + 1) % SCREENS)} aria-label={`${over} ${number} ${unit} ${under} ${below}. Next screen`}>
      <svg viewBox="0 0 360 360" aria-hidden="true">
        <defs><linearGradient id="watch-steel" x2="1" y2="1"><stop stopColor="#a9c3ca" /><stop offset=".45" stopColor="#43606a" /><stop offset="1" stopColor="#8fabb3" /></linearGradient></defs>
        <path className="strap" d="M88 -20H272V380H88Z" />
        <path d="M338 114h12a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-12zM338 208h12a8 8 0 0 1 8 8v22a8 8 0 0 1-8 8h-12z" fill="#7d98a0" />
        <circle cx="180" cy="180" r="170" fill="url(#watch-steel)" /><circle className="ring" cx="180" cy="180" r="162" />
        {ring > 0 && <path d={`M${at(143, 0)}A143 143 0 ${ring > 30 ? 1 : 0} 1 ${at(143, ring)}`} className="minutes" />}
        {Array.from({ length: 60 }, (_, minute) => minute % 5 ? <path key={minute} d={`M${at(153, minute)}L${at(146, minute)}`} stroke="#9fc3cb" strokeWidth="1.6" /> : minute % 10 ? <path key={minute} d={`M${at(155, minute)}L${at(135, minute)}`} stroke="#e8f7fa" strokeWidth="5" strokeLinecap="round" /> : minute ? <text key={minute} transform={`translate(${at(143, minute)}) rotate(${minute * 6})`} textAnchor="middle" dominantBaseline="central" fontSize="20" fontWeight="800" fill="#e8f7fa">{minute}</text> : null)}
        <path d="M180 50l-13-24h26z" fill="#e8f7fa" />
        <circle cx="180" cy="180" r="124" fill="url(#watch-steel)" /><circle className="glass" cx="180" cy="180" r="119" />
      </svg>
      <span className="watch-text"><span key={screen}><small>{over}</small><strong>{number}{unit && <i>{unit}</i>}</strong><b>{under}{below && <small>{below}</small>}</b></span><em aria-hidden="true">{screens.map((one, index) => <i key={one[0]} className={index === screen ? "on" : ""} />)}</em></span>
    </button>
  );
}
