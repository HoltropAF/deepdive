import { useRef, useState, type ReactNode } from "react";
import { AnimalCard } from "../components/AnimalCard";
import { Segmented } from "../components/Choice";
import { Rays, Sky } from "../components/Daylight";
import { Search } from "../components/Bits";
import { Icon } from "../components/Icon";
import { Chosen, FilterButton, matches, type Order, type Wanted } from "../components/WildFilters";
import { fits } from "../components/Fields";
import { NightLights } from "../components/NightLights";
import { SawForm } from "../components/SawForm";
import type { useTabSwipe } from "../components/useTabSwipe";
import { times, type Dive } from "../dives";
import { FamilyCard } from "../components/FamilyCard";
import { Reef, type Zone } from "../scenes/Reef";
import { seasonNow } from "../seasons";
import { moves } from "../settings";
import { momentNow } from "../prefs";
import { read, write } from "../storage";
import { startled } from "../tricks";
import { everyAnimal } from "../wildlife";
import type { Log } from "../useLog";

export function Wildlife({ log, open, tabs, swipe }: { log: Log; open: (dive: Dive) => void; tabs: ReactNode; swipe: ReturnType<typeof useTabSwipe> }) {
  const [page, setPage] = useState<"met" | "yet">("met");
  const [chosen, setChosen] = useState("");
  // The animal you just touched does its trick first, and then its card opens.
  const [playing, setPlaying] = useState("");
  const busy = useRef(false);
  const touch = (name: string) => {
    if (busy.current) return;
    if (startled(name)) log.find("tricks");
    if (!moves()) return setChosen(name);
    busy.current = true;
    setPlaying(name);
    window.setTimeout(() => { busy.current = false; setPlaying(""); setChosen(name); }, 700);
  };
  const season = seasonNow(log.profile.birthday);
  const [family, setFamily] = useState<{ name: string; zone: Zone }>();
  // The name you want to add, or "?" when you still have to say who it was.
  const [adding, setAdding] = useState("");
  const [query, setQuery] = useState("");
  const [wanted, setWanted] = useState<Wanted>({});
  const [sort, setSort] = useState(() => read<Order>("dd-wild-sort", "often"));
  const [moment, setMoment] = useState(() => momentNow(read<"day" | "night">("dd-moment", "day")));
  const seen = new Set(log.animals.map((one) => one.name.toLowerCase()));
  const last = (one: (typeof log.animals)[number]) => one.dives.reduce((date, dive) => (dive.date > date ? dive.date : date), "");
  const lined = sort === "often" ? log.animals : [...log.animals].sort((a, b) => (sort === "new" ? last(b).localeCompare(last(a)) : 0) || a.name.localeCompare(b.name));
  const met = lined.map((one) => ({ name: one.name, dives: times(one) }));
  const yet = everyAnimal().filter((name) => !seen.has(name.toLowerCase())).map((name) => ({ name, dives: 0 }));
  const every = page === "met" ? met : yet;
  // Other names find an animal too, like "whitetip" or "Chelonia".
  const named = every.filter((one) => fits(one.name, query));
  const list = named.filter((one) => matches(one.name, wanted));
  const elsewhere = query.trim() ? (page === "met" ? yet : met).filter((one) => fits(one.name, query) && matches(one.name, wanted)).length : 0;
  return (
    <section className={`page wildlife ${moment === "night" ? "at-night" : ""}`} {...swipe}>
      <Rays />
      <header className="up-here">
        <Sky night={moment === "night"} boat={log.dives.some((dive) => /boat|liveaboard/.test(dive.entry))} season={season} />
        <h1>Library</h1>
        {tabs}
        <Search value={query} onChange={setQuery} label="Find an animal">{every.length > 0 && <FilterButton names={named.map((one) => one.name)} wanted={wanted} setWanted={setWanted} sort={page === "met" ? sort : undefined} setSort={(next) => { setSort(next); write("dd-wild-sort", next); }} />}</Search>
        <div className="toggles">
          <div className="segmented" role="tablist" aria-label="Wildlife">
            <button type="button" role="tab" aria-selected={page === "met"} onClick={() => setPage("met")}>Met<small>{met.length}</small></button>
            <button type="button" role="tab" aria-selected={page === "yet"} onClick={() => setPage("yet")}>Not yet<small>{yet.length}</small></button>
          </div>
          <Segmented className="moment" label="Day or night" value={moment} options={[{ value: "day", label: "Day", mark: <Icon name="sun" size={19} /> }, { value: "night", label: "Night", mark: <Icon name="moon" size={19} /> }]} onChange={(next) => { setMoment(next); write("dd-moment", next); }} />
        </div>
        <Chosen wanted={wanted} setWanted={setWanted} />
      </header>
      {adding && <SawForm log={log} name={adding === "?" ? undefined : adding} close={() => setAdding("")} />}
      {page === "met" && !met.length && <p className="empty">Add animals when you log a dive, and they swim in here.</p>}
      {page === "yet" && !yet.length && <p className="empty">You have met them all!</p>}
      {elsewhere > 0 && <button type="button" className="elsewhere" onClick={() => setPage(page === "met" ? "yet" : "met")}>{elsewhere} {list.length ? "more " : ""}in {page === "met" ? "Not yet" : "Met"} ›</button>}
      {every.length > 0 && !list.length && !elsewhere && <p className="empty">{named.length || !query.trim() ? "Nobody fits all of that. Take something away above." : <>No animal called “{query.trim()}” here yet.<button type="button" className="plain" onClick={() => setAdding(query.trim())}>I saw this one</button></>}</p>}
      {page === "met" && !query.trim() && (list.length > 0 || !met.length) && <div className="who-else"><button type="button" className={met.length ? "" : "alone"} aria-label="Who else? Add an animal you saw" onClick={() => setAdding("?")}>
        <svg viewBox="0 0 92 58" aria-hidden="true"><path d="M5 29C18 8 48 6 64 25C70 20 78 13 87 11C83 22 83 36 87 47C78 45 70 38 64 33C48 52 18 50 5 29Z" /><path d="M36 21.500V36.500M28.500 29H43.500" /></svg>Who else?
      </button></div>}
      {list.length > 0 && <Reef key={page} list={list} unmet={page === "yet"} night={moment === "night"} apart={Boolean(wanted.group || query.trim())} choose={touch} playing={playing} season={season} egg={season === "easter" && !log.profile.secrets?.includes("egg") ? () => log.find("egg") : undefined} family={(name, zone) => setFamily({ name, zone })} />}
      {moment === "night" && moves() && <NightLights found={() => log.find("glow")} />}
      {family && <FamilyCard {...family} met={met} choose={setChosen} close={() => setFamily(undefined)} />}
      {chosen && <AnimalCard name={chosen} log={log} close={() => setChosen("")} open={open} />}
    </section>
  );
}
