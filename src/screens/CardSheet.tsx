// A school, a buddy, a place or a piece of gear up close: what your dives say about it, and what you want to remember.
import { useRef, useState, type ReactNode } from "react";
import { cardId, linkOf, type Card } from "../cards";
import { AnimalCard } from "../components/AnimalCard";
import { Animal } from "../components/Bits";
import { BuddyPicture } from "../components/BuddyPicture";
import { Switch } from "../components/Choice";
import { Dialog } from "../components/Dialog";
import { FitPhoto, PlacePhoto } from "../components/FitPhoto";
import { Icon, type IconName } from "../components/Icon";
import { Popup } from "../components/Popup";
import { Portrait, SHOPS, shopOf, Shopfront } from "../components/Portraits";
import { countBy, spellDate, spellSpan, spellTime, titleOf, type Dive } from "../dives";
import { nextLook } from "../faces";
import { animalsWith, countriesOf, type Shelved } from "../library";
import { usePhotos } from "../photos";
import { placesFor } from "../scenery";
import type { Log } from "../useLog";

const Fact = ({ icon, name, value }: { icon: IconName; name: string; value: string }) => <div className="know"><Icon name={icon} size={21} /><span>{name}</span><b>{value}</b></div>;
function Own({ icon, name, value, hint, link, save }: { icon: IconName; name: string; value?: string; hint: string; link?: string; save: (value: string) => void }) {
  return <label className="know"><Icon name={icon} size={21} /><span>{name}</span><input key={value} defaultValue={value} placeholder={hint} maxLength={200} onBlur={(event) => event.target.value.trim() !== (value || "") && save(event.target.value)} onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()} />{link && <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`Open ${name.toLowerCase()}`}><Icon name="out" size={18} /></a>}</label>;
}

export function CardSheet({ log, one, look, scene, place = 0, close, open }: { log: Log; one: Shelved; look?: number; scene?: ReactNode; place?: number; close: (name?: string) => void; open: (dive: Dive) => void }) {
  const { kind, name, dives, card } = one;
  const [animal, setAnimal] = useState("");
  const [naming, setNaming] = useState<string>();
  const [picking, setPicking] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [photo] = usePhotos(card?.photo ? [card.photo] : []);
  const [every, setEvery] = useState(false);
  const save = (change: Partial<Card>) => log.saveCard({ kind, name, changed: 0, ...card, ...change });
  const picture = photo ? <FitPhoto src={photo.data} alt={`You and ${name}`} fit={card?.page} /> : scene;
  const other = () => save({ look: nextLook(look ?? 0) });
  const oldest = dives.at(-1), newest = dives[0];
  const minutes = dives.reduce((sum, dive) => sum + (dive.minutes || 0), 0);
  const places = countBy(dives, (dive) => dive.area).sort((a, b) => b[1] - a[1]);
  const where = places.filter(([area]) => area), countries = countriesOf(dives), list = useRef<HTMLHeadingElement>(null);
  const deepest = Math.max(0, ...dives.map((dive) => dive.depth || 0));
  const seen = animalsWith(dives).slice(0, 12);
  const count = `${dives.length} ${dives.length === 1 ? "dive" : "dives"}${kind === "buddy" ? " together" : ""}`;
  const under = { school: places[0]?.[0] || "", buddy: oldest ? `Your buddy since ${new Date(`${oldest.date}T12:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}` : "", place: places[0]?.[0] || "", gear: one.sort }[kind];
  const remember = { school: "What I want to remember", buddy: "Good to know", place: "For next time", gear: "Good to know" }[kind];
  const hint = { school: "Small groups, ask for a torch…", buddy: "Uses little air, loves wrecks…", place: "Where to park, when to go…", gear: "Bought in 2024, service in June…" }[kind];
  return (
    <div className="backdrop" onClick={() => close()}>
      <Dialog as="article" className="sheet library-card" onClose={close} aria-label={name}>
        <header>
          <button type="button" className="close" onClick={() => close()} aria-label="Close"><Icon name="close" size={18} /></button>
          <h1>{name}</h1>
          {under && <p>{one.passing && oldest ? `You met on ${spellDate(oldest.date)}` : under}</p>}
          {kind === "school" && <button type="button" className="art shop-art" aria-label="Another building" title="Tap for another building" onClick={() => save({ look: (shopOf(one) + 5) % SHOPS || SHOPS })}><Shopfront look={shopOf(one)} /></button>}
          {kind === "buddy" && (one.passing && !photo
            ? <button type="button" className="art face" aria-label="Another look" title="Tap for another look" onClick={other}><Portrait name={name} look={look} /></button>
            : <div className="own-photo">{picture}<button type="button" className="change" aria-label="Change the picture" onClick={() => setPicking(true)}><Icon name="pen" size={16} /></button></div>)}
        </header>
        <div className="knows">
          {newest ? <Fact icon="day" name={count} value={kind === "buddy" ? `last on ${spellDate(newest.date)}` : spellSpan(oldest!.date, newest.date)} /> : <p className="sub">No dives yet. It is here for later.</p>}
          {minutes > 0 && <Fact icon="clock" name="Under water" value={spellTime(minutes)} />}
          {kind === "buddy" && where.length === 1 && <Fact icon="globe" name="Together in" value={where[0][0]} />}
          {kind === "buddy" && where.length > 1 && <button type="button" className="know" onClick={() => list.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}><Icon name="globe" size={21} /><span>Together in</span><b>{countries.length > 1 ? `${countries.length} countries` : `${countries[0]}, ${where.length} places`} ›</b></button>}
          {kind === "place" && deepest > 0 && <Fact icon="wave" name="Deepest here" value={`${deepest} m`} />}
          {(kind === "school" || kind === "gear") && <Own icon="globe" name="Website" hint="add" value={card?.site} link={linkOf(card?.site)} save={(site) => save({ site })} />}
          {(kind === "school" || kind === "buddy") && <Own icon="phone" name="Contact" hint="add" value={card?.contact} save={(contact) => save({ contact })} />}
          {kind !== "gear" && <div className="know"><Icon name="heart" size={21} /><span>{kind === "place" ? "Dive here again" : "Dive with them again"}</span><Switch label={kind === "place" ? "Dive here again" : "Dive with them again"} checked={card?.again === true} onChange={(again) => save({ again: again || undefined })} /></div>}
          {kind === "buddy" && <div className="know"><Icon name="wave" size={21} /><span>Only met along the way</span><Switch label="Only met along the way" checked={one.passing} onChange={(passing) => save({ passing })} /></div>}
        </div>
        <h2>{remember}</h2>
        <textarea key={card?.note} aria-label={remember} defaultValue={card?.note} placeholder={hint} maxLength={1000} onBlur={(event) => event.target.value.trim() !== (card?.note || "") && save({ note: event.target.value })} />
        {kind !== "gear" && seen.length > 0 && <><h2>{kind === "buddy" ? "Met together" : "Met here"}</h2><div className="met-with">{seen.map((who) => <button type="button" key={who} aria-label={who} onClick={() => setAnimal(who)}><Animal name={who} /></button>)}</div></>}
        {kind === "buddy" && where.length > 1 && <><h2 ref={list}>Where you dived together</h2><div className="rows">{where.map(([where, many]) => <p className="row" key={where}><b>{where}</b><em>{many} {many === 1 ? "dive" : "dives"}</em></p>)}</div></>}
        {dives.length > 0 && <><h2>The dives</h2><div className="rows">{(every ? dives : dives.slice(0, 5)).map((dive) => <button type="button" className="row" key={dive.id} onClick={() => open(dive)}><b>{titleOf(dive)}</b><em>{spellDate(dive.date)} ›</em></button>)}</div>{!every && dives.length > 5 && <button type="button" className="plain wide" onClick={() => setEvery(true)}>All {dives.length} dives</button>}</>}
        <div className="little"><button type="button" onClick={() => setNaming(name)}><Icon name="pen" size={17} />Change the name</button>{!dives.length && <button type="button" onClick={() => { save({ gone: true }); close(); }}>Delete</button>}</div>
      </Dialog>
      {naming !== undefined && <div onClick={(event) => event.stopPropagation()}><Popup title="Change the name" onClose={() => setNaming(undefined)} className="form"><p className="sub">It changes in all {dives.length > 1 ? `${dives.length} dives` : "your dives"}. If the new name is already there, the two become one.</p><input aria-label="Name" value={naming} maxLength={120} onChange={(event) => setNaming(event.target.value)} autoFocus /><div className="actions"><button type="button" className="plain" onClick={() => setNaming(undefined)}>Cancel</button><button type="button" className="primary" disabled={!naming.trim()} onClick={() => { const next = naming.trim(); if (log.rename(kind, name, next)) close(cardId(kind, next)); }}>Save</button></div></Popup></div>}
      {picking && <div onClick={(event) => event.stopPropagation()}><BuddyPicture name={name} dives={dives} places={placesFor(dives)} place={place} look={look} card={card} others={(log.profile.cards || []).flatMap((other) => (other.gone ? [] : other.photo || []))} picture={picture} save={save} move={() => { setPicking(false); setPlacing(true); }} close={() => setPicking(false)} /></div>}
      {placing && photo && <div onClick={(event) => event.stopPropagation()}><PlacePhoto src={photo.data} name={name} page={card?.page} strip={card?.strip} close={() => setPlacing(false)} save={(page, strip) => { save({ page, strip }); setPlacing(false); }} /></div>}
      {animal && <div onClick={(event) => event.stopPropagation()}><AnimalCard name={animal} log={log} close={() => setAnimal("")} open={(dive) => { setAnimal(""); open(dive); }} /></div>}
    </div>
  );
}
