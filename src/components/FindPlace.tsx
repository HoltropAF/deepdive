// Finding a place on the map: you look it up, and choose the one you mean. What you choose is remembered.
import { useEffect, useState, type FormEvent } from "react";
import type { Spot } from "../atlas";
import { lookUp, tilesAround, viewOf, type Match } from "../lookup";
import { Popup } from "./Popup";
import { Icon } from "./Icon";

const Tiles = ({ lon, lat, zoom, high, gone }: { lon: number; lat: number; zoom: number; high: number; gone?: () => void }) => <div aria-hidden="true">{tilesAround(lon, lat, zoom, 560, high).map((tile) => <img key={tile.src + tile.left} src={tile.src} alt="" draggable={false} style={{ left: tile.left, top: tile.top }} onError={gone} />)}</div>;
const Credit = () => <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>;

// Every place it could be, on one map. Tap the right one.
function Matches({ list, choose }: { list: Match[]; choose: (match: Match) => void }) {
  const view = viewOf(list, 250, 130);
  return (
    <div className="place-map tall">
      <Tiles {...view} high={210} />
      {view.pins.map((pin, index) => <button type="button" className="pin" key={list[index].full} style={{ left: `calc(50% + ${pin.left}px)`, top: `calc(50% + ${pin.top}px)` }} onClick={() => choose(list[index])} aria-label={list[index].full}>{index + 1}</button>)}
      <Credit />
    </div>
  );
}

export function FindPlace({ words, choose, close }: { words: string; choose: (match: Match) => void; close: () => void }) {
  const [typed, setTyped] = useState(words);
  const [list, setList] = useState<Match[]>();
  const [said, setSaid] = useState("");
  const look = async (wanted: string) => {
    if (!wanted.trim()) return;
    setSaid("Looking…");
    setList(undefined);
    try { const found = await lookUp(wanted.trim()); setList(found); setSaid(found.length ? "" : "Nothing found. Try the island or the country with it."); }
    catch { setSaid(navigator.onLine ? "The map doesn’t answer now. Try again in a minute." : "You are offline. Look it up when you’re connected."); }
  };
  useEffect(() => { void look(words); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Popup title="Find it on the map" onClose={close}>
      <form className="find-place" onSubmit={(event: FormEvent) => { event.preventDefault(); void look(typed); }}><input aria-label="Place to find" value={typed} maxLength={80} onChange={(event) => setTyped(event.target.value)} /><button type="submit" className="round" aria-label="Look it up"><Icon name="search" /></button></form>
      {said && <p role="status">{said}</p>}
      {list && list.length > 0 && <><Matches list={list} choose={choose} /><div className="rows">{list.map((one, index) => <button type="button" className="row" key={one.full} onClick={() => choose(one)}><i className="pin">{index + 1}</i><b>{one.name}<small>{one.full.split(", ").slice(1).join(", ")}</small></b><em>›</em></button>)}</div></>}
      <p className="hint">Tap the right one. Only the name you typed is sent to OpenStreetMap.</p>
    </Popup>
  );
}

// A still picture of the street map, with a flag on the place. Without internet it is simply not there.
export function PlaceMap({ spot, change }: { spot: Spot; change?: () => void }) {
  const [gone, setGone] = useState(!navigator.onLine);
  if (gone) return change ? <button type="button" className="find-link" onClick={change}><Icon name="globe" size={17} />Find it on the map</button> : null;
  return (
    <div className="place-map">
      <Tiles lon={spot.lon} lat={spot.lat} zoom={7} high={150} gone={() => setGone(true)} />
      <i aria-hidden="true"><Icon name="flag" size={18} /></i>
      {change && <button type="button" onClick={change}>Not here?</button>}
      <Credit />
    </div>
  );
}
