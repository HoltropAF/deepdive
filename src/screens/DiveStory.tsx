// Looking back at a dive the way you logged it: from the dive shop down to the reef and back up. A screen without anything to tell is left out.
// Settings has a switch for the short version, on one page: DiveSheet.
import { useRef, useState, type ReactNode, type UIEvent } from "react";
import { AnimalCard } from "../components/AnimalCard";
import { Animal } from "../components/Bits";
import { Air, Gear, Shoal, Shop, Table, View } from "../components/Deep";
import { Descent, useDescent } from "../components/Descent";
import { Dialog } from "../components/Dialog";
import { Face } from "../components/Face";
import { Icon, type IconName } from "../components/Icon";
import { LogPage } from "../components/LogPage";
import { PhotoStrip } from "../components/Photos";
import { ShareDive } from "../components/ShareDive";
import { spellDate, titleOf } from "../dives";
import { Scene } from "../scenes/Scene";
import { backdropOf, hasLights, placeOf } from "../scenes/places";
import { moves } from "../settings";
import type { DiveView } from "./DiveSheet";
import { feelings, firstAlone, lookOf, type Drawn } from "./words";

type Told = [icon: IconName, name: string, value: string | undefined | false, open?: () => void];
const Told = ({ lines }: { lines: Told[] }) => <dl className="lines-list">{lines.filter(([, , value]) => value).map(([icon, name, value, open]) => <div className="line" key={name}><div className="cell"><Icon name={icon} size={21} /><dt>{name}</dt><dd>{open ? <button type="button" onClick={open}>{value} ›</button> : value}</dd></div></div>)}</dl>;

export function DiveStory({ log, dive, close, edit, openGroup, show }: DiveView) {
  const [card, setCard] = useState("");
  const [sharing, setSharing] = useState(false);
  const follow = useDescent();
  // One swipe past the last page, and you are back where you came from.
  const left = useRef(false);
  const scroll = (event: UIEvent<HTMLElement>) => {
    follow(event);
    const sheet = event.currentTarget, rest = sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop;
    if (event.target !== sheet || left.current) return;
    sheet.toggleAttribute("data-leaving", rest < sheet.clientHeight - 8);
    if (rest < 6) { left.current = true; close(); }
  };
  const group = log.groups.find((one) => one.id === dive.group);
  const mates = group ? log.dives.filter((one) => one.group === group.id).reverse() : [];
  const number = log.numbers.get(dive.id);
  const night = Boolean(dive.night);
  const chosen = (field: Drawn, name: string, icon: IconName): Told => { const look = lookOf(field, dive[field]); return [look?.icon || icon, name, look?.label]; };
  const used = dive.airIn !== undefined && dive.airOut !== undefined && dive.airIn > dive.airOut ? dive.airIn - dive.airOut : 0;

  const weather = [["clock", "Started at", dive.time], chosen("entry", "Went in from", "boat"), ["moon", "Night dive", night && "yes"], chosen("weather", "Weather", "partly"), chosen("waves", "Waves", "water1"), chosen("swell", "Swell", "water1")] as Told[];
  const water = [chosen("current", "Current", "wave"), chosen("sight", "Visibility", "high"), ["search", "Could see", dive.vis !== undefined && `${dive.vis} m`], ["warm", "Water", dive.temp !== undefined && `${dive.temp} °C`]] as Told[];
  const gear = [["suit", "Suit", dive.suit === "none" ? "no suit" : dive.suit], ["tank", "Tank", dive.tank], ["weight", "Weights", dive.weight], ["plus", "Other gear", dive.gear], ["gauge", "Air", (dive.airIn !== undefined || dive.airOut !== undefined) && `${dive.airIn ?? "?"} → ${dive.airOut ?? "?"} bar`], ["wave", "Used", used > 0 && `${used} bar`]] as Told[];
  const tells = (lines: Told[]) => lines.some(([, , value]) => value);
  const big = (value: number | undefined, unit: string, name: string) => value !== undefined && <p className="number"><span><b>{value}</b><i>{unit}</i></span>{name}</p>;
  const air = <Air night={night} entry={dive.entry} />;

  // Every screen, and what the arrow to it says.
  const screens: Array<[name: string, to: string, tells: boolean, screen: ReactNode]> = [
    ["start", "", true, <>
      <Shop />
      <p className="over">{number ? `Dive ${number} · ` : ""}{spellDate(dive.date)}{dive.example && " · example"}</p>
      <h1>{titleOf(dive)}</h1>
      <Told lines={[["globe", "Country or area", dive.area !== titleOf(dive) && dive.area], [group?.kind || "trip", "Part of", group && `${group.name}, ${mates.findIndex((one) => one.id === dive.id) + 1} of ${mates.length}`, () => openGroup(group!.id)], ["school", "School", dive.school !== titleOf(dive) && dive.school], ["buddy", "Buddy", dive.buddy], ["guide", "Guide", firstAlone(log.dives, dive) ? "without, for the first time" : lookOf("led", dive.led)?.label]]} />
      <Gear />
    </>],
    ["surface", "To the water", tells(weather), <>{air}<h2><em>0 m</em>At the surface</h2><Told lines={weather} /></>],
    ["going-down", "Dive deeper", tells(water) || dive.depth !== undefined || dive.minutes !== undefined, <>
      <View /><h2><em aria-hidden="true">↓</em>The dive</h2>
      <div className="numbers">{big(dive.depth, "m", "Deepest")}{big(dive.minutes, "min", "Under water")}</div>
      <Told lines={water} />
    </>],
    ["reef", "To the reef", dive.animals.length > 0 || dive.skills.length > 0, <>
      <Scene className="behind" place={placeOf([dive], group)} tall={backdropOf(dive, group)} lights={hasLights(dive)} />
      <h2><em>{dive.depth ? `${dive.depth} m` : "↓"}</em>{dive.animals.length ? "Met down there" : "On the reef"}</h2>
      {dive.animals.length > 0 && <div className="met-there">{dive.animals.map((name) => <button type="button" key={name} onClick={() => setCard(name)}><Animal name={name} />{name}</button>)}</div>}
      {dive.skills.length > 0 && <><h3>Learned on this dive</h3><ul className="skills">{dive.skills.map((name) => <li key={name}><Icon name="done" size={15} />{name}</li>)}</ul></>}
    </>],
    ["coming-up", "On the way up", Boolean(dive.feel || dive.note || dive.stop || dive.photos?.length), <>
      <h2><em>5 m</em>{dive.feel ? `It was ${feelings[dive.feel]}` : "On the way up"}</h2>
      {dive.feel && <Face feel={dive.feel} size={104} />}
      {dive.note && <p className={`told ${dive.note.length > 160 ? "long" : ""}`}>{dive.note}</p>}
      {dive.stop && <Told lines={[["done", "Safety stop", "made"]]} />}
      <PhotoStrip names={dive.photos} />
      <Shoal className="low" />
    </>],
    ["back-up", "To the surface", tells(gear), <>{air}<h2><em>0 m</em>Back up</h2><Told lines={gear} /></>],
    ["table", "Into your logbook", true, <>
      <Table />
      <div className="table-head"><h2>In your logbook</h2><button type="button" onClick={edit}><Icon name="pen" size={16} />Edit</button></div>
      <LogPage log={log} dive={dive} edit={edit} open={setCard} />
    </>],
  ];
  const told = screens.filter(([, , shown]) => shown);
  return (
    <div className="backdrop">
      <Dialog as="article" className={`sheet dive-down recap ${night ? "night" : ""}`} onClose={close} onScroll={scroll} data-weather={dive.weather} data-waves={dive.waves} data-current={dive.current} data-sight={dive.sight} aria-label={titleOf(dive)}>
        <Descent />
        <div className="form-bar"><button type="button" className="close" onClick={() => setSharing(true)} aria-label="Share this dive"><Icon name="share" size={19} /></button><button type="button" className="close" onClick={close} aria-label="Close"><Icon name="close" size={18} /></button></div>
        {told.map(([name, , , screen], index) => <section className={name} key={name}>{screen}<button type="button" className="deeper" onClick={(event) => event.currentTarget.closest("section")?.nextElementSibling?.scrollIntoView({ behavior: moves() ? "smooth" : "auto" })}>{told[index + 1]?.[1] || "Close your logbook"}<i aria-hidden="true" /></button></section>)}
        <div className="tail" />
      </Dialog>
      {sharing && <ShareDive log={log} dive={dive} close={() => setSharing(false)} />}
      {card && <AnimalCard name={card} log={log} close={() => setCard("")} open={(other) => { setCard(""); if (other.id !== dive.id) show(other); }} />}
    </div>
  );
}
