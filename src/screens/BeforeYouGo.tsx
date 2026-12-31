// Before you go diving: how long it still is, a card to show at the school, whether you need a refresher, how much weight to
// ask for, and who you could meet there. You fill in the days and a place; the rest comes from your own dives.
import { useState } from "react";
import { AnimalCard } from "../components/AnimalCard";
import { Animal } from "../components/Bits";
import { Shop } from "../components/Deep";
import { Dialog } from "../components/Dialog";
import { Icon } from "../components/Icon";
import { Line, Typed } from "../components/Lines";
import { Popup } from "../components/Popup";
import puffer from "../assets/logo/puffer.svg?url";
import { spellDate, spellSpan, titleOf, today, type Dive } from "../dives";
import { knownNames, world } from "../names";
import { spotOf, wordsKey } from "../atlas";
import { FindPlace, PlaceMap } from "../components/FindPlace";
import type { Match } from "../lookup";
import { agenciesNow, bestOf, freshness, higher, limitOf, names, refreshersOf } from "../training";
import { cleanTrips, countdown, lastDay, livesAt, pickOf, sayTrip, weightsOf, type Trip } from "../trip";
import type { Log } from "../useLog";

const short = (date: string) => spellDate(date, date.slice(0, 4) !== today().slice(0, 4));
// What a school wants to know at a glance.
function factsFor(log: Log) {
  const groups = log.groups.filter((group) => !group.example || log.examples), mine = agenciesNow(), every = [...mine, ...(["padi", "ssi"] as const).filter((one) => !mine.includes(one))];
  const tops = every.flatMap((one) => { const stop = bestOf(log.dives, groups, one); return stop ? [{ agency: one, stop }] : []; });
  // What you have of your own comes first, and with both the highest.
  const own = tops.filter((one) => mine.includes(one.agency)).sort((a, b) => higher(a.stop, b.stop)), first = own[0] || tops[0], best = first?.stop, agency = first?.agency || mine[0];
  const also = own.filter((one) => one !== first).map((one) => `${one.stop.course.name} · ${names[one.agency]}`);
  const numbers = (mine.length > 1 ? mine : [agency]).flatMap((one) => { const number = tops.find((top) => top.agency === one)?.stop.group?.number || log.profile.numbers?.[one]; return number ? [{ name: mine.length > 1 ? names[one] : "Number", number }] : []; });
  return {
    title: best ? `${best.course.name} · ${names[agency]}` : log.profile.level, group: best?.group, date: best?.date, limit: best?.group && limitOf(best.group),
    also, numbers, dives: log.dives.length + log.profile.before,
    deepest: Math.max(0, ...log.dives.map((dive) => dive.depth || 0)), last: log.dives.map((dive) => dive.date).sort().at(-1),
    again: refreshersOf(log.dives, groups)[0]?.date, nights: log.dives.filter((dive) => dive.night).length,
  };
}
const Pass = ({ log }: { log: Log }) => {
  const facts = factsFor(log);
  return <span className="pass">
    <img src={puffer} alt="" /><strong>{log.profile.name || "Your diver card"}</strong><small>{facts.title || "Add your course in Training"}{facts.also.map((one) => <span key={one}>{one}</span>)}</small>
    <span className="pass-facts"><span><b>{facts.dives}</b>{facts.dives === 1 ? "dive" : "dives"}</span><span><b>{facts.deepest ? `${facts.deepest} m` : "–"}</b>deepest</span><span><b>{facts.last ? short(facts.last) : "–"}</b>last dive</span></span>
    {facts.numbers.map(({ name, number }) => <span className="pass-number" key={name}>{name}<b>{number}</b></span>)}
  </span>;
};

export function ToShow({ log, close }: { log: Log; close: () => void }) {
  const facts = factsFor(log);
  const lines = [["Certificate", facts.date && spellDate(facts.date)], ["School", facts.group?.school], ["May go to", facts.limit && `${facts.limit} m`], ["Last refresher", facts.again && spellDate(facts.again)], ["Night dives", facts.nights > 0 && String(facts.nights)]].filter(([, value]) => value);
  return (
    <div className="backdrop">
      <Dialog as="article" className="sheet to-show" onClose={close} aria-label="Your card to show">
        <button type="button" className="close" onClick={close} aria-label="Close"><Icon name="close" size={18} /></button>
        <h1>To show</h1>
        <Pass log={log} />
        <dl>{lines.map(([name, value]) => <div key={String(name)}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        <p>{!log.profile.name && "Your name comes from Settings, Profile. "}This is your own overview. A school can always ask for the official card.</p>
      </Dialog>
    </div>
  );
}

function CouldMeet({ log, area, list, close, open }: { log: Log; area: string; list: string[]; close: () => void; open: (dive: Dive) => void }) {
  const [card, setCard] = useState("");
  // The order is made once, so nothing jumps away when you tap a heart.
  const [few] = useState(() => pickOf(list, log.profile.hopes || []));
  const [all, setAll] = useState(false);
  const hopes = log.profile.hopes || [], has = (name: string) => hopes.includes(name);
  const hope = (name: string) => log.setProfile({ ...log.profile, hopes: has(name) ? hopes.filter((one) => one !== name) : [...hopes, name] });
  return (
    <div className="backdrop">
      <Dialog as="article" className="sheet could-meet" onClose={close} aria-label="Who you could meet">
        <button type="button" className="close" onClick={close} aria-label="Close"><Icon name="close" size={18} /></button>
        <h1>Who you could meet</h1>
        <p>{area}: they live around there, and you haven’t met them yet. Tap a heart for the ones you hope for.</p>
        <ul>{(all ? [...few, ...list.filter((name) => !few.includes(name))] : few).map((name) => <li key={name}><button type="button" onClick={() => setCard(name)}><Animal name={name} /><b>{name}</b></button><button type="button" className="hope" aria-pressed={has(name)} aria-label={`I hope for ${name}`} onClick={() => hope(name)}><Icon name="heart" size={20} /></button></li>)}</ul>
        {!all && list.length > few.length && <button type="button" className="plain wide" onClick={() => setAll(true)}>All {list.length} kinds</button>}
      </Dialog>
      {card && <AnimalCard name={card} log={log} close={() => setCard("")} open={(dive) => { setCard(""); open(dive); }} />}
    </div>
  );
}

export function BeforeYouGo({ log, id, close, open }: { log: Log; id: string; close: () => void; open: (dive: Dive) => void }) {
  const trips = log.profile.trips || [], trip = trips.find((one) => one.id === id);
  const [editing, setEditing] = useState(!trip?.area);
  const [line, setLine] = useState("");
  const [shown, setShown] = useState<"" | "card" | "weights" | "who" | "map">("");
  const put = (part: Partial<Trip>) => log.setProfile({ ...log.profile, trips: cleanTrips([...trips.filter((one) => one.id !== id), { id, date: "", until: "", area: "", ...trip, ...part }]) });
  const spot = trip?.area ? spotOf({ place: "", area: trip.area }) : undefined;
  // The place you choose on the map gets its own name in your trip, and is remembered under that name.
  const pin = (one: Match) => {
    if (!trip) return;
    const area = one.country && one.country !== one.name ? `${one.name}, ${one.country}` : one.name;
    log.setProfile({ ...log.profile, found: { ...log.profile.found, [wordsKey(area)]: { name: one.name, country: one.country || one.name, lon: one.lon, lat: one.lat } }, trips: cleanTrips([...trips.filter((other) => other.id !== id), { ...trip, area }]) });
    setShown("");
    setLine("");
  };
  // Typed a place yourself? Then the map opens with every place of that name. One from the list, or one you chose before, needs no question.
  const named = () => {
    setLine("");
    const area = trip?.area || "";
    if (area && navigator.onLine && !world.includes(area) && !log.profile.found?.[wordsKey(area)] && !log.dives.some((dive) => dive.area === area)) setShown("map");
  };
  const facts = factsFor(log), last = [facts.last, facts.again].filter((one): one is string => Boolean(one)).sort().at(-1);
  const there = trip && trip.date <= today(), left = trip && countdown(today(), trip.date), then = last && trip ? freshness(last, trip.date) : undefined;
  const weights = weightsOf(log.dives), usual = weights[0];
  const met = new Set(log.animals.map((one) => one.name.toLowerCase()));
  const living = trip?.area ? livesAt(trip.area) : [], who = living.filter((name) => !met.has(name.toLowerCase())), hoped = who.filter((name) => log.profile.hopes?.includes(name));
  return (
    <div className="backdrop">
      <Dialog as="article" className="sheet dive-down before" onClose={close} aria-label="Before you go">
        <div className="form-bar"><button type="button" className="close" onClick={close} aria-label="Close"><Icon name="close" size={18} /></button></div>
        <section className="start">
          <Shop />
          <h1>{trip ? "Before you go" : "Plan a trip"}</h1>
          {left && !editing && <button type="button" className="to-go" onClick={() => setEditing(true)} aria-label="Change the day or the place">{!there && <b>{left.count}</b>}<span>{there ? sayTrip(trip, today()) : `${left.unit} to go`}<small>{[spellSpan(trip.date, lastDay(trip)), trip.area].filter(Boolean).join(" · ")}</small></span><Icon name="pen" size={17} /></button>}
          {!trip && <p className="to-start">When and where do you go? Your dives come later, once you’ve made them.</p>}
          {editing && <div className="lines-list">
            <Line id="when" icon="day" name="From" value={trip ? spellDate(trip.date) : ""} open={line} setOpen={setLine}><input type="date" aria-label="First day" value={trip?.date || ""} min={trip && trip.date < today() ? trip.date : today()} onChange={(event) => { const date = event.target.value; if (date >= today()) put({ date }); }} /></Line>
            {trip && <Line id="until" icon="day" name="Until" value={trip.until ? spellDate(trip.until) : ""} open={line} setOpen={setLine}><input type="date" aria-label="Last day" value={trip.until} min={trip.date} onChange={(event) => put({ until: event.target.value })} /></Line>}
            {trip && <Line id="where" icon="globe" name="Where" value={trip.area} open={line} setOpen={(next) => (next ? setLine(next) : named())}><Typed name="Where" hint="A country or an island" value={trip.area} known={knownNames(log.dives, log.groups, "area")} more={world} onChange={(area) => put({ area })} close={() => setLine("")} keep={named} /></Line>}
            {trip && <div className="little"><button type="button" onClick={() => { log.setProfile({ ...log.profile, trips: trips.filter((one) => one.id !== id) }); close(); }}>I’m not going</button><button type="button" onClick={() => { if (line === "where") named(); setLine(""); setEditing(false); }}>Done</button></div>}
          </div>}
          {trip?.area && (spot ? <PlaceMap key={`${spot.lon} ${spot.lat}`} spot={spot} change={editing ? () => setShown("map") : undefined} /> : <button type="button" className="find-link" onClick={() => setShown("map")}><Icon name="globe" size={17} />Find it on the map</button>)}
          <button type="button" className="pass-button" onClick={() => setShown("card")} aria-label="Your card, to show at the school"><Pass log={log} /></button>
          <ul className="to-do">
            {then && <li data-level={then.level}><Icon name="again" size={22} /><span><b>{then.level === "fresh" ? "Still fresh" : then.level === "rusty" ? "A refresher is a good idea" : "Do a refresher first"}</b><small>{then.count} {then.unit} by then</small></span></li>}
            {usual && <li><button type="button" onClick={() => setShown("weights")}><Icon name="weight" size={22} /><span><b>Ask for {usual.weight}</b><small>{usual.suit ? `Last time, with your ${usual.suit} suit` : "What you had last time"}</small></span><i aria-hidden="true">›</i></button></li>}
            {who.length > 0 && <li><button type="button" onClick={() => setShown("who")}><Icon name="found" size={22} /><span><b>Who you could meet</b><small>{hoped.length ? `You hope for ${hoped.slice(0, 2).join(" and ").toLowerCase()}${hoped.length > 2 ? ` and ${hoped.length - 2} more` : ""}` : `${who.length} kinds you haven’t met yet`}</small></span><i aria-hidden="true">›</i></button></li>}
          </ul>
        </section>
      </Dialog>
      {shown === "map" && trip && <FindPlace words={trip.area} choose={pin} close={() => setShown("")} />}
      {shown === "card" && <ToShow log={log} close={() => setShown("")} />}
      {shown === "who" && trip && <CouldMeet log={log} area={trip.area} list={who} close={() => setShown("")} open={open} />}
      {shown === "weights" && <Popup title="How much weight" onClose={() => setShown("")}><div className="rows">{weights.map(({ suit, weight, dive }) => <button type="button" className="row" key={suit} onClick={() => open(dive)}><b>{weight}<small>{suit ? `${suit} suit` : "No suit written down"}</small></b><em>{titleOf(dive).split(",")[0]}, {spellDate(dive.date)} ›</em></button>)}</div><p>A place to start. Fresh water, another tank or another suit changes it, so do a weight check.</p><button type="button" className="plain" onClick={() => setShown("")}>Close</button></Popup>}
    </div>
  );
}
