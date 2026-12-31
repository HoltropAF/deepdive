import { useLight } from "./light";
import { cleanTrips } from "./trip";
import { useEffect, useRef, useState } from "react";
import { Compass } from "./components/Compass";
import { Icon, type IconName } from "./components/Icon";
import { Party } from "./components/Party";
import { UpdateBar } from "./components/UpdateBar";
import { Visitor } from "./components/Visitor";
import { listenForBack, pushScreen } from "./components/layers";
import { DiveForm } from "./screens/DiveForm";
import { pref } from "./prefs";
import { read } from "./storage";
import { BeforeYouGo } from "./screens/BeforeYouGo";
import { DiveSheet } from "./screens/DiveSheet";
import { DiveStory } from "./screens/DiveStory";
import { GroupForm, newId } from "./screens/GroupForm";
import { GroupSheet } from "./screens/GroupSheet";
import { Home } from "./screens/Home";
import { Logs } from "./screens/Logs";
import { Settings } from "./screens/Settings";
import { Stats } from "./screens/Stats";
import { Library } from "./screens/Library";
import { titleOf, type Dive, type Group } from "./dives";
import { seasonNow } from "./seasons";
import { moves } from "./settings";
import { useUpdate } from "./updates";
import { useLog } from "./useLog";
import { useSync } from "./useSync";

export type Tab = "logs" | "wildlife" | "home" | "stats" | "settings";
const tabs: Array<[Tab, IconName | null, string]> = [["logs", "watch", "Logs"], ["wildlife", "mask", "Library"], ["home", null, "Home"], ["stats", "dive", "Stats"], ["settings", "sliders", "Settings"]];

export function App() {
  const update = useUpdate();
  const log = useLog();
  const sync = useSync(log);
  const [tab, setTab] = useState<Tab>(() => pref("start"));
  const [openId, setOpenId] = useState("");
  const [form, setForm] = useState<{ dive?: Dive; group?: string } | null>(null);
  const [groupId, setGroupId] = useState("");
  const [groupForm, setGroupForm] = useState<{ group?: Group; course?: string; agency?: "padi" | "ssi"; name?: string; to?: number } | null>(null);
  const group = log.groups.find((one) => one.id === groupId);
  const open = log.dives.find((dive) => dive.id === openId);

  const season = seasonNow(log.profile.birthday);
  useEffect(() => { document.documentElement.dataset.season = season; }, [season]);

  const go = (next: Tab) => {
    if (next === tab) return window.scrollTo({ top: 0, behavior: "smooth" });
    pushScreen({ ddTab: next });
    setTab(next);
    window.scrollTo(0, 0);
  };
  useLight(tab);
  useEffect(() => listenForBack((event) => { setTab((event.state as { ddTab?: Tab } | null)?.ddTab || "home"); window.scrollTo(0, 0); }), []);

  // A secret, as in SideQuest: hold the Home button, and the compass takes you back to an earlier dive.
  const [spinning, setSpinning] = useState(false);
  const holding = useRef(0);
  const held = useRef(false);
  const letGo = () => window.clearTimeout(holding.current);
  const hold = () => {
    held.current = false;
    holding.current = window.setTimeout(() => {
      const dive = log.dives[Math.floor(Math.random() * log.dives.length)];
      if (!dive) return;
      held.current = true;
      const show = () => { setSpinning(false); setOpenId(dive.id); log.say(`The compass takes you back to ${titleOf(dive)}`); log.find("compass"); };
      if (!moves()) return show();
      setSpinning(true);
      window.setTimeout(show, 900);
    }, 800);
  };

  const [going, setGoing] = useState("");
  // Without an id it is a new trip. From the form it already has a day, and maybe a place.
  const plan = (id = "", start?: { date: string; area: string }) => {
    const next = id || newId();
    if (start) log.setProfile({ ...log.profile, trips: cleanTrips([...(log.profile.trips || []), { id: next, until: "", ...start }]) });
    setGoing(next);
  };
  const openDive = (dive: Dive) => setOpenId(dive.id);
  const add = () => setForm({});
  // Settings has the choice: the whole dive again, or straight into your logbook.
  const OneDive = read("dd-story", true) ? DiveStory : DiveSheet;
  return (
    <main className="shell">
      <div className="sea" aria-hidden="true"><i className="rays two" /><i className="rays" /><div className="bubbles">{[1, 2, 3, 4, 5, 6].map((one) => <i key={one} />)}</div></div>
      {tab === "home" && <Home log={log} add={add} open={openDive} plan={plan} />}
      {tab === "logs" && <Logs log={log} add={add} open={openDive} openGroup={setGroupId} newGroup={() => setGroupForm({})} newCourse={(course, agency, name, to) => setGroupForm({ course, agency, name, to })} plan={plan} />}
      {tab === "wildlife" && <Library log={log} open={openDive} plan={plan} />}
      {tab === "stats" && <Stats log={log} open={openDive} />}
      {tab === "settings" && <Settings log={log} sync={sync} />}

      {(tab === "home" || tab === "wildlife") && moves() && <Visitor key={tab} found={() => log.find("shadow")} />}

      <UpdateBar />
      <nav className="bottom-nav" aria-label="Main">
        {tabs.map(([id, icon, label]) => icon
          ? <button type="button" key={id} className={tab === id ? "selected" : ""} aria-current={tab === id ? "page" : undefined} onClick={() => go(id)}><Icon name={icon} />{label}{id === "settings" && update?.later && <i className="unseen" aria-label="a new version is ready" />}</button>
          : <button type="button" key={id} className={`home-button ${tab === id ? "selected" : ""} ${spinning ? "spinning" : ""}`} aria-label={label} aria-current={tab === id ? "page" : undefined}
              onClick={() => { if (held.current) { held.current = false; return; } go(id); }}
              onPointerDown={hold} onPointerUp={letGo} onPointerLeave={letGo} onPointerCancel={letGo} onContextMenu={(event) => event.preventDefault()}><Compass /></button>)}
      </nav>

      {going && <BeforeYouGo key={going} log={log} id={going} close={() => setGoing("")} open={(dive) => { setGoing(""); openDive(dive); }} />}
      {group && <GroupSheet log={log} group={group} close={() => setGroupId("")} open={openDive} add={() => setForm({ group: group.id })} edit={() => setGroupForm({ group })} />}
      {groupForm && <GroupForm log={log} group={groupForm.group} course={groupForm.course} agency={groupForm.agency} name={groupForm.name} to={groupForm.to} close={() => setGroupForm(null)} saved={(id) => { setGroupForm(null); setGroupId(id); }} />}
      {open && <OneDive key={open.id} log={log} dive={open} show={openDive} openGroup={(id) => { setOpenId(""); setGroupId(id); }} close={() => setOpenId("")} edit={() => { setOpenId(""); setForm({ dive: open }); }} />}
      {form && <DiveForm log={log} plan={(start) => { setForm(null); plan("", start); }} dive={form.dive} group={form.group} remove={form.dive && (() => { setForm(null); log.remove(form.dive!); })} close={() => setForm(null)} saved={(id) => { setForm(null); setOpenId(id); }} />}
      {log.party && <Party key={log.party.id} party={log.party} done={log.endParty} />}
      {log.toast && <div className="toast" role="status"><p>{log.toast.text}</p>{log.toast.undo && <button type="button" onClick={() => { const { undo } = log.toast!; log.hush(); undo!(); }}>Undo</button>}</div>}
    </main>
  );
}
