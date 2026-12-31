// All about one animal, and when you met it.
import { useState } from "react";
import { createPortal } from "react-dom";
import { spellDate, titleOf, type Dive } from "../dives";
import { aboutOf, isSpecies, meanings, states, taxonOf } from "../facts";
import { alsoCalled } from "../kinds";
import { dutchOf } from "../dutch";
import { familyOf } from "../families";
import { PLATE, plateOf, pointers } from "../plates";
import { activeOf, spotOf } from "../spots";
import type { Sighting } from "../sightings";
import type { Log } from "../useLog";
import { pref } from "../prefs";
import { moves } from "../settings";
import { trickOf } from "../tricks";
import { drawnAs, isKnown, isLight, pictureOf } from "../wildlife";
import { AnimalForm } from "./AnimalForm";
import { Dialog } from "./Dialog";
import { Depth, Size } from "./Figures";
import { RangeMap } from "./RangeMap";
import { SawForm } from "./SawForm";
import { useTabSwipe } from "./useTabSwipe";
import { Icon } from "./Icon";

const scale = ["LC", "NT", "VU", "EN", "CR", "EW", "EX"] as const;
type Page = "looks" | "biology" | "mine";

export function AnimalCard({ name, log, close, open }: { name: string; log: Log; close: () => void; open: (dive: Dive) => void }) {
  const [editing, setEditing] = useState(false);
  const dives = log.animals.find((one) => one.name.toLowerCase() === name.toLowerCase())?.dives || [];
  const loose = log.animals.find((one) => one.name.toLowerCase() === name.toLowerCase())?.loose || [];
  const [placing, setPlacing] = useState<{ from?: Sighting }>();
  const facts = aboutOf(name);
  const [page, setPage] = useState<Page>(facts ? "looks" : "mine");
  // Touch it here too.
  const [played, setPlayed] = useState(0);
  const others = alsoCalled(name);
  const spot = spotOf(name);
  const many = dives.length + loose.length;
  const met = many > 0;
  const where = spot && <section className="spot"><h3>Where to spot {met ? "it" : "your first"}</h3><p>{spot.spot}</p>{spot.when && <p className="when"><Icon name={/night|sunset|dusk/i.test(spot.when.split(".")[0]) ? "moon" : "sun"} size={17} />{spot.when}</p>}</section>;
  const plate = plateOf(name);
  const marks = plate?.marks || [];
  const spots = pointers(marks);
  const family = taxonOf(name);
  const genus = facts && isSpecies(facts) && facts.latin.includes(" ") ? facts.latin.split(" ") : undefined;
  const ranks = plate ? [["Kingdom", "Animalia"], ["Phylum", plate.phylum], ["Class", plate.class], ["Order", plate.order], ["Family", family], ["Genus", genus && <i>{genus[0]}</i>], ["Species", genus && <i>{`${genus[0][0]}. ${genus.slice(1).join(" ")}`}</i>]].filter(([, value]) => value) as Array<[string, React.ReactNode]> : [];
  const tabs: Array<[Page, string]> = facts ? [["looks", "Recognise"], ["biology", "Biology"], ["mine", "My records"]] : [["mine", "My records"]];
  const swipe = useTabSwipe((by) => { const next = tabs[tabs.findIndex(([id]) => id === page) + by]; if (next) setPage(next[0]); });
  const danger = facts && <section className="rare" data-state={facts.state}>
    <h3>Red List status</h3>
    <p className="scale" aria-hidden="true">{scale.map((one) => <i key={one} className={one === facts.state ? "on" : ""}>{one}</i>)}</p>
    <p><b>{states[facts.state]}</b> <small>{meanings[facts.state]}.{facts.ai ? " Written by an AI: look it up at iucnredlist.org." : facts.state !== "NE" && " IUCN Red List, December 2026."}</small></p>
  </section>;
  return createPortal(
    <div className="backdrop pop-backdrop" onClick={close}>
      <Dialog className="animal-card" onClose={close} aria-label={name}>
        <button type="button" className="close" onClick={close} aria-label="Close"><Icon name="close" size={18} /></button>
        <header className={`plate ${isLight(name) ? "dark" : ""}`}>
          <small>{[familyOf(name) !== name && familyOf(name), family].filter(Boolean).join(" · ") || facts?.sort}</small>
          <h2>{name}</h2>
          {facts && <p>{facts.kind !== name && `${facts.kind}, `}{isSpecies(facts) ? <i>{facts.latin}</i> : facts.latin}{plate?.author && <small> {plate.author}</small>}</p>}
          {pref("dutch") && dutchOf(name) && <p className="in-dutch"><small>In Dutch</small> {dutchOf(name)}</p>}
          <div className="figure-plate" style={{ aspectRatio: `${PLATE.wide} / ${PLATE.high}` }}>
            {pictureOf(name) ? <span className="actor" key={played} data-trick={played ? trickOf(name) : undefined} onClick={() => moves() && setPlayed(played + 1)}><img src={pictureOf(name)} alt="" /></span> : <i className="letter">{name[0]?.toUpperCase()}</i>}
            <svg viewBox={`0 0 ${PLATE.wide} ${PLATE.high}`} aria-hidden="true">{spots.map(({ x, y, toX, toY }, index) => <g key={index}><path d={`M${toX} ${toY}L${x} ${y}`} /><circle cx={toX} cy={toY} r="2.600" /><circle cx={x} cy={y} r="11.500" className="number" /><text x={x} y={y + 4.300}>{index + 1}</text></g>)}</svg>
            {met && <span className="met"><b>MET</b>{many} {many === 1 ? "dive" : "dives"}</span>}
          </div>
          {facts && <p className="how-big">{facts.size}</p>}
          {facts?.ai && <p className="by-ai">Made with AI</p>}
          {drawnAs(name) && drawnAs(name) !== name && <p className="how-big">Drawn as a relative, the {drawnAs(name)!.toLowerCase()}</p>}
        </header>
        {tabs.length > 1 && <div className="line-tabs" role="tablist" aria-label={name}>{tabs.map(([id, title]) => <button type="button" role="tab" key={id} aria-selected={id === page} onClick={() => setPage(id)}>{title}{id === "mine" && many > 0 && <small> {many}</small>}</button>)}</div>}
        <div className="animal-text" {...swipe}>
          {page === "looks" && facts && <>
            {marks.length > 0 && <ol className="marks">{marks.map((mark) => <li key={mark.name}><b>{mark.name}</b>{mark.why}</li>)}</ol>}
            {plate?.like && <p className="like"><b>Easy to mix up with</b>{plate.like.split(/\(([A-Z][a-z]+(?: [a-z]+)?)\)/).map((part, index) => (index % 2 ? <i key={part}>{part}</i> : part))}</p>}
            {where}
            <div className="figures"><Depth facts={facts} dives={dives} />{plate && plate.range.length > 0 && <div className="figure"><b>{facts.where}</b><RangeMap range={plate.range} dives={dives} log={log} /><small>{dives.length > 0 ? <><i /> your dives</> : "roughly where it lives"}</small></div>}</div>
            {(!facts.ai || plateOf(name) && log.kinds.some((kind) => kind.id === name.toLowerCase() && kind.ai?.state)) && danger}
          </>}
          {page === "biology" && facts && <>
            <p className="fact">{facts.fact}</p>
            {ranks.length > 0 && <section className="ranks"><h3>Classification</h3><dl>{ranks.map(([rank, value], index) => <div key={rank} style={{ paddingLeft: index * 9 }}><dt>{rank}</dt><dd>{value}</dd></div>)}</dl></section>}
            <div className="figures"><Size name={name} facts={facts} /><div className="figure habits"><dl>{([["Kind of animal", facts.sort], ["Eats", plate?.eats], ["Active", { day: "By day", night: "At night" }[activeOf(name)!] || "Not clear"], ["Depth", facts.depth]] as const).map(([label, value]) => value && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></div></div>
            {facts.ai ? <p className="tip">Written by an AI, and checked by you. DeepDive did not look this up, so it doesn’t count for badges.</p> : <p className="tip">Looked up in 2026, mostly at FishBase, SeaLifeBase and museums. The map is a rough sketch. See a mistake? Report it under Settings.</p>}
          </>}
          {page === "mine" && <>
            {met ? <>
              {dives.length > 0 && <table><thead><tr><th>Date</th><th>Dive</th><th>Depth</th></tr></thead><tbody>{[...dives].reverse().map((dive) => <tr key={dive.id} onClick={() => { close(); open(dive); }}><td>{spellDate(dive.date)}</td><td><button type="button">{titleOf(dive)}</button></td><td>{dive.depth !== undefined ? `${dive.depth} m` : ""}</td></tr>)}</tbody></table>}
              {loose.length > 0 && <div className="rows">{loose.map((one) => <button type="button" className="row" key={one.id} onClick={() => setPlacing({ from: one })}><b>{log.groups.find((group) => group.id === one.group)?.name || "Somewhere"}</b><em>link to a dive ›</em></button>)}</div>}
              {dives.length > 0 && <p className="sub">First met on {spellDate(dives[0].date)}{dives.some((dive) => dive.depth) && dives.length > 1 && `, between ${Math.min(...dives.flatMap((dive) => dive.depth ?? []))} and ${Math.max(...dives.flatMap((dive) => dive.depth ?? []))} m deep`}.</p>}
            </> : <p>You haven’t met it yet. It gets its stamp when you do.</p>}
            {others.length > 0 && <p className="lives"><small>You also called it</small>{others.join(", ")}</p>}
            {!isKnown(name) && <section className="spot"><h3>One of your own</h3><p>Is it another name for something you already have, or does it belong in a group?</p><button type="button" className="plain" onClick={() => setEditing(true)}>Edit name or group</button>{facts?.ai && <button type="button" className="plain" onClick={() => { log.dropAbout(name); setPage("mine"); }}>Take away what the AI wrote</button>}</section>}
            <button type="button" className="plain" onClick={() => setPlacing({})}>{met ? "I saw it another time" : "I saw this one"}</button>
          </>}
        </div>
        {placing && <SawForm log={log} name={name} from={placing.from} close={() => setPlacing(undefined)} />}
        {editing && <AnimalForm log={log} name={name} close={() => setEditing(false)} saved={close} />}
      </Dialog>
    </div>,
    document.body,
  );
}
