// Everything you collect: the animals, and then the schools, buddies, places and gear from your dives.
import { useState } from "react";
import { cardId, type CardKind } from "../cards";
import { Crew, CrewBar } from "../components/Crew";
import { Kits } from "../components/Kits";
import { Popup } from "../components/Popup";
import { Harbours } from "../components/Harbour";
import { Portrait } from "../components/Portraits";
import { SceneArt } from "../components/SceneArt";
import { Shelf } from "../components/Shelf";
import { useTabSwipe } from "../components/useTabSwipe";
import { WorldMap } from "../components/WorldMap";
import type { Dive } from "../dives";
import { facesOf } from "../faces";
import { friendsOf, shelf, type Shelved } from "../library";
import { scenes, scenesOf } from "../scenery";
import { read, write } from "../storage";
import { useDepth } from "../light";
import type { Log } from "../useLog";
import { CardSheet } from "./CardSheet";
import { Wildlife } from "./Wildlife";

const pages = ["Wildlife", "Schools", "Buddies", "Places", "Gear"] as const;
type Page = (typeof pages)[number];
const dived = (one: Shelved) => (one.dives.length ? `${one.dives.length} ${one.dives.length === 1 ? "dive" : "dives"}` : "not dived yet");

export function Library({ log, open, plan }: { log: Log; open: (dive: Dive) => void; plan: (id: string) => void }) {
  const [page, setPageState] = useState(() => { const last = read<Page>("dd-library", "Wildlife"); return pages.includes(last) ? last : "Wildlife"; });
  const setPage = (next: Page) => { setPageState(next); write("dd-library", next); window.scrollTo(0, 0); };
  useDepth(pages.indexOf(page), pages.length);
  const swipe = useTabSwipe((by) => { const next = pages[pages.indexOf(page) + by]; if (next) setPage(next); });
  const [chosen, setChosen] = useState<{ kind: CardKind; id: string; fresh?: boolean }>();
  const [adding, setAdding] = useState<{ kind: "school" | "buddy"; name: string }>();
  const cards = log.profile.cards || [];
  const [passing, setPassing] = useState(false);
  const listOf = (kind: CardKind) => shelf(kind, log.dives, cards);
  const one = chosen && listOf(chosen.kind).find((item) => cardId(item.kind, item.name) === chosen.id);
  const choose = (item: Shelved) => setChosen({ kind: item.kind, id: cardId(item.kind, item.name) });
  const tabs = <div className="line-tabs" role="tablist" aria-label="Library">{pages.map((name) => <button type="button" role="tab" key={name} aria-selected={page === name} onClick={() => setPage(name)}>{name}</button>)}</div>;
  const faces = facesOf(listOf("buddy"));
  const lookOf = (item: Shelved) => faces.get(cardId("buddy", item.name));
  const places = scenesOf(listOf("buddy").filter((item) => !item.passing));
  const sceneOf = (item: Shelved) => <SceneArt scene={scenes[places.get(cardId("buddy", item.name)) ?? 0]} name={item.name} look={lookOf(item)} pals={friendsOf(item.dives, 2)} />;
  const tile = (item: Shelved, first?: number | (() => void)) => <button type="button" className="portrait" key={item.name} onClick={() => { if (typeof first === "function") first(); choose(item); }}><Portrait name={item.name} look={lookOf(item)} /><b>{item.name}</b><small>{dived(item)}</small></button>;
  const rows = (list: Shelved[]) => <section className="chart-card"><div className="rows">{list.map((item) => <button type="button" className="row" key={item.name} onClick={() => choose(item)}><b>{item.name}<small>{item.kind === "gear" ? item.sort : item.dives[0]?.area}</small></b><em>{dived(item)} ›</em></button>)}</div></section>;
  if (page === "Wildlife") return <Wildlife log={log} open={open} tabs={tabs} swipe={swipe} />;
  return (
    <section className="page library" {...swipe}>
      <header className="head"><h1>Library</h1></header>
      {tabs}
      {page === "Schools" && <Shelf key={page} list={listOf("school")} label="Find a dive school" one="school" more="schools" add={() => setAdding({ kind: "school", name: "" })} empty="The dive schools from your log come here.">{(list) => <Harbours list={list} groups={log.groups} choose={choose} />}</Shelf>}
      {page === "Buddies" && <Shelf key={page} list={listOf("buddy")} label="Find a buddy" one="buddy" more="buddies" add={() => setAdding({ kind: "buddy", name: "" })} empty="Everyone you dive with comes here." above={<CrewBar people={listOf("buddy")} show={() => setPassing(true)} />}>{(list) => {
        // Who you met along the way is behind the bar, and here only when you search or filter.
        const own = list.filter((item) => !item.passing), others = list.length < listOf("buddy").length ? list.filter((item) => item.passing) : [];
        return <>{own.length > 0 && <Crew people={own} sceneOf={sceneOf} choose={choose} />}{others.length > 0 && <div className="tiles small">{others.map(tile)}</div>}</>;
      }}</Shelf>}
      {passing && <Popup title="Met along the way" onClose={() => setPassing(false)}><div className="tiles small">{listOf("buddy").filter((item) => item.passing).map((item) => tile(item, () => setPassing(false)))}</div></Popup>}
      {page === "Places" && <Shelf key={page} list={listOf("place")} label="Find a dive site" one="place" more="places" empty="Fill in where you dived, and it appears here and on the map." above={(order) => <WorldMap log={log} sites={listOf("place")} order={order} open={open} choose={choose} plan={plan} />}>{(list) => (list.length < listOf("place").length ? rows(list) : null)}</Shelf>}
      {page === "Gear" && <Shelf key={page} list={listOf("gear")} label="Find a piece of gear" one="piece" more="pieces" empty="Fill in your suit, tank or weights when you log a dive." above={<Kits log={log} open={open} />}>{(list) => {
        // Your weights are on the cards above, so here only when you look for them.
        const pieces = list.length < listOf("gear").length ? undefined : list.filter((item) => item.sort !== "Weights");
        return !pieces ? rows(list) : pieces.length > 0 && <><h2 className="next-head">Everything you used</h2><div className="pieces">{pieces.map((item) => <button type="button" key={item.name} onClick={() => choose(item)}><b>{item.name}</b><span>{dived(item)} ›</span></button>)}</div></>;
      }}</Shelf>}
      {one && <CardSheet scene={one && sceneOf(one)} place={one && places.get(cardId("buddy", one.name))} look={one && faces.get(cardId("buddy", one.name))} key={cardId(one.kind, one.name)} log={log} one={one} fresh={chosen?.fresh} close={(id) => setChosen(id ? { kind: one.kind, id } : undefined)} open={(dive) => { setChosen(undefined); open(dive); }} />}
      {adding && <Popup title={adding.kind === "school" ? "Add a dive school" : "Add a buddy"} onClose={() => setAdding(undefined)} className="form"><input aria-label="Name" value={adding.name} maxLength={120} placeholder={adding.kind === "school" ? "One you want to dive with, perhaps" : "Their name"} autoFocus onChange={(event) => setAdding({ ...adding, name: event.target.value })} /><div className="actions"><button type="button" className="plain" onClick={() => setAdding(undefined)}>Cancel</button><button type="button" className="primary" disabled={!adding.name.trim()} onClick={() => { const name = adding.name.trim(); if (log.saveCard({ kind: adding.kind, name, changed: 0 }, true)) { setAdding(undefined); setChosen({ kind: adding.kind, id: cardId(adding.kind, name), fresh: true }); } }}>Add</button></div></Popup>}
    </section>
  );
}
