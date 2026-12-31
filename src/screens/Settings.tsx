import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { names } from "../training";
import { Search } from "../components/Bits";
import { AiAnimals, AiCourses, AiGuess, AiSites } from "../components/AiMore";
import { SawForm } from "../components/SawForm";
import { AiImport } from "../components/AiImport";
import { Fold, Segmented, Switch } from "../components/Choice";
import { Dialog } from "../components/Dialog";
import { Icon } from "../components/Icon";
import { Popup } from "../components/Popup";
import { Puffer } from "../components/Puffer";
import { useTabSwipe } from "../components/useTabSwipe";
import { readBackup } from "../backup";
import { spellDate } from "../dives";
import logo from "../../public/logo.svg?url";
import { accents, applyLook, fields, type Accent, type ThemeChoice } from "../settings";
import { keeps, read, write } from "../storage";
import { agenciesNow, bestOf, higher } from "../training";
import { startsSmall, startTrips } from "../tripSize";
import { moments, pref, setPref, starts, type Prefs } from "../prefs";
import { applyUpdate, checkForUpdate, useUpdate } from "../updates";
import { lights, shine, useDepth, type Light } from "../light";
import type { Log } from "../useLog";
import type { Sync } from "../useSync";

const pages = [["general", "General"], ["profile", "Profile"], ["look", "Look"], ["logs", "Logs"], ["data", "Data"]] as const;
type PageId = (typeof pages)[number][0];
const REPO = "https://github.com/HoltropAF/deepdive";
const LINKS: Array<[string, string]> = [["Report a bug or suggest something", `${REPO}/issues/new`], ["View the repository", REPO]];
const SOCIAL: Array<[string, string]> = [["GitHub", "https://github.com/HoltropAF"], ["Instagram", "https://instagram.com/AnnuhFloor"], ["Threads", "https://www.threads.com/@annuhfloor"], ["TikTok", "https://www.tiktok.com/@annuhfloor98"], ["Vinted", "https://www.vinted.nl/member/50873825"]];
const NEWS = ["More to choose in Settings: the page the app opens on, Wildlife by day or at night, Dutch names, celebrations, which trip comes first, and a safety stop that is already switched on. And every choice is just words now, with a line under yours.", "Logs has a search bar now, with small buttons to filter and sort, and to make your trips large or compact. The plus asks whether you want to log a dive or plan a trip. In Settings, under Logs, you choose how trips start.", "There are ten levels now. You keep yours, and the last four are hard to reach.", "The list in Stats is small: one row for each, close together.", "Every form has the same calm look now: a line to fill in, and one bright button. Making a trip or a course is one short list.", "Trips has a compact view: every trip on one small line, and a tap shows its dives.", "Not sure which animal you saw? Tap that line under Who did you meet, describe it, and an AI gives you a few to choose from.", "Your dive sites can have their depth, best season and what lives there. An AI writes it, and you check it first.", "Animals have their Dutch name on their card, and you can search for them in Dutch.", "An AI can add new animals now, with their biology and a drawing, and new courses and modules. You check everything first, and their card says Made with AI. Look in Settings, Data, Add with AI.", "Do you dive with PADI and SSI? Choose Both in Settings, under Profile, and Training shows a line for each. Your card shows both too.", "A course or module that is not in the list? Tap Add your own and type its name. It is remembered.", "Looking and changing are two things now: the pages of a place, a buddy, a school, a trip and your gear only change after you tap Edit.", "The app only updates when you want it to. When a new version is ready you see a small bar: choose Update, or Later. Later you find it at the top of Settings.", "Your planned trips are on the world map in Places, with a flag. Is a place not right, or not known? Look it up on the street map, and it is remembered.", "The list below the map is short now: a country, how many dives, and a tap shows them.", "On a tablet, a computer or a phone on its side the menu stands on the left now, and every page uses the room: two cards in a row, and a trip with its dives next to it.", "The light behind the pages is different now. In Settings, under Look, you choose: per page, deeper per tab, or by the clock.", "Stats has four short pages now: overall, under water with all your dives in one sea, animals and badges. Swipe between them.", "Gear shows what you usually have, and one tap puts it in a new dive.", "Places is a large map now, with small islands and borders. Open a country and it flies there, with your dive sites below.", "Your buddies are real divers now, in twenty places under water that follow your last dive together. You can put your own photo there too. Did you dive with more people? Tick them all when you log a dive.", "Your dive schools each have their own jetty now, with who you met with them in the water. Tap the building on a school’s page for another one.", "Plan a trip with its days and place, and before you go see your card to show, whether you need a refresher, how much weight to ask for, and who you could meet.", "More than one stop on the way up? Add each with its depth and minutes, and the line of your dive shows them all.", "Training is a new tab in Logs: your courses and modules as one line going down, with a line of its own for PADI and for SSI. On top is how long ago your last dive was, and whether a refresher is a good idea.", "With Dive again off, a dive opens straight in your logbook, with a tab for the dive itself.", "The pages of your logbook really turn, and six highlights of a dive say why they are there: a first time, critically endangered, an old friend.", "Your logbook opens at the end of a dive, with tabs for what you found, and for your badges.", "The page in your logbook shows what you found: a picture of the place with the animals where they live, and a list with their scientific names and who was new.", "The page in your logbook tells the whole dive now, and one more swipe closes it.", "The screens of a dive line up: every title is at the same height once you are at the water.", "Wildlife is now the Library: next to the animals are your dive schools, buddies, places and gear, each with its own page, your notes, search and filters.", "Dived with someone you don’t know, or with a group? You can fill that in now.", "New pictures in the bar at the bottom.", "Looking back is a dive too: open a dive and go down again, with the weather and the animals of that day. Rather have it short? Switch off Dive again in Settings, under Logs.", "At the end of a dive is its page in your logbook, with the stamp and the badges you earned on it.", "Names you used before are offered while you type, and the app asks about a likely typo.", "Dives of the same week at the same place or with the same school: the app asks whether they belong together.", "There is a new secret badge.", "Logging a dive is all new. You start in the dive shop and dive down screen by screen, with one short list at a time.", "The weather, the waves and the water in that form change with what you fill in.", "Ten animals are drawn again, closer to the real ones, such as the octopus, the squid and the wobbegong.", "Every animal has a new card: a plate with numbers that shows how to recognise it, its classification, a map and your own records.", "Your photos sync too now.", "Add up to three photos to a dive, and share a dive as a picture.", "Let an AI write out your dives from screenshots or a paper logbook, under Settings, Data.", "Touch an animal in Wildlife and see what it does. There are secrets to find too: look in Stats, under Badges.", "A new logo: the puffer has its own bubble now. Your phone may keep the old icon until you install the app again.", "You can sign in with a password now. Choose one under Settings, Data, Sync.", "Sign in under Settings, Data, and your dives are kept in your own database, on every device. It still works without internet.", "Wildlife has a sky with the sun or the moon, a search bar, and a boat now and then if you dive from one. Stats has a page for your gear.", "Stats has a map of the world with your dives, medals from bronze to diamond, your tanks, your best dives and how your list of animals grew.", "Saw an animal, but no idea on which dive? Tap I saw this one on its card, and link it later.", "All seven kinds of sea turtle have their own card. The Sea turtle you had is now called Green turtle.", "Two names for one animal? Open the card of one you typed yourself to join them, or to choose its group.", "Wildlife has filters, and a night: see who is out after dark.", "Animal cards now name the family in biology.", "Eighteen new animals to meet, from hammerheads to pygmy seahorses.", "Relatives swim together in Wildlife. Tap a group to see everyone in it.", "Logs can show a calendar, with a bubble on every day you dived. Switch it on in Settings, under Logs.", "Filter all your dives: at night, with a guide or without, from the shore or a boat.", "Logs has a second view: all your dives in one numbered table. Tap Depth or Time to sort.", "You can now also go in from a jetty, a liveaboard, a lake or a pool, and a set finds your buddies in its dives.", "Stats counts your gear and how you went in.", "The watch in Stats goes to the next screen by itself. Tap it to go faster.", "Stats has four tabs now: your diving, your places, your animals and your badges. Every place you dived has a stamp of its own; tap one for the dives you made there.", "A new card for every animal: how big it is next to a diver, how deep it lives, and where and when to spot it.", "Stats shows who you met most in bubbles: the more dives, the bigger the bubble. Tap one for its card.", "Wildlife is one long reef now, from the open water down to the sand. Not yet is the same reef, with the shapes of who is still to meet.", "Your phone is asked to keep your dives, also when it runs out of room.", "The home screen brings back one of your dives. The animals you met swim past; tap a circle to call one.", "Six more places: a sea grass meadow, a slope from the shore, a sand channel, a reef running down into the blue, and new drawings of the wreck and the night.", "Corals grow out of the rock, and the page of a dive shows the same place as Home.", "Every dive on Home has its own place now: a wall, a coral garden, a rock, an arch, a sandy bottom, a pier or your first lessons.", "Inside a dive the three most special animals hang on the line. Tap one for its card.", "A dive watch in Stats: tap it for the next screen.", "A new look: light falls into the water, down to the deep.", "Every trip has its own poster and stamp.", "Badges and levels, under Stats.", "Every animal has a card: how rare it is, where it lives, how big it gets and something fun to know.", "Logging a dive is now a dive itself: down to the reef, and back up past the safety stop.", "Every dive is drawn as a line through the water, with the animals you met.", "Dives of one course, trip or school can go together. You fill in the school and the gear once.", "Your puffer fish shows how a dive felt.", "Night dives are really dark. Did you meet ostracods? Then look closely.", "The first version: Logs, Wildlife, Stats and Settings around the compass.", "Log a dive with as much or as little as you like. You choose what the form asks.", "Six colours, light and dark.", "A backup in one file, and back again.", "A new logo, and it likes to be tapped."];

function VersionBar() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [unseen, setUnseen] = useState(() => read("dd-seen", "") !== __APP_VERSION__);
  const update = useUpdate();
  return (
    <div className="version-bar">
      <span>v{__APP_VERSION__}</span>
      {update ? <button type="button" onClick={() => { setMessage("One moment…"); void applyUpdate(); }}>{update.version ? `Update to ${update.version}` : "Update now"}</button> : <button type="button" onClick={() => { setMessage("Checking…"); void checkForUpdate().then(setMessage); }}>Check for updates</button>}
      <button type="button" onClick={() => { setOpen(true); setUnseen(false); write("dd-seen", __APP_VERSION__); }}>What’s new{unseen && <i className="unseen" aria-label="not read yet" />}</button>
      {message && <p role="status">{message}</p>}
      {open && <div className="backdrop" onClick={() => setOpen(false)}><Dialog className="sheet" onClose={() => setOpen(false)} aria-label="What’s new"><button type="button" className="close" onClick={() => setOpen(false)} aria-label="Close"><Icon name="close" size={18} /></button><p className="over">Version {__APP_VERSION__}</p><h1>What’s new</h1><ul className="news">{NEWS.map((line) => <li key={line}>{line}</li>)}</ul></Dialog></div>}
    </div>
  );
}

// One choice from prefs.ts: a switch, or a short list that opens.
function Pref({ of, name, about }: { of: "dutch" | "party" | "stop"; name: string; about: string }) {
  const [on, setOn] = useState(() => pref(of));
  return <div className="setting"><span><b>{name}</b><small>{about}</small></span><Switch label={name} checked={on} onChange={(next) => { setOn(next); setPref(of, next); }} /></div>;
}
function PrefList<K extends "start" | "moment">({ of, name, options, within }: { of: K; name: string; within?: boolean; options: ReadonlyArray<readonly [Prefs[K], string]> }) {
  const [now, setNow] = useState(() => pref(of));
  return <Fold within={within} title={name} value={options.find(([id]) => id === now)?.[1]}><Segmented className="swatches" label={name} value={now} options={options.map(([value, label]) => ({ value, label }))} onChange={(next) => { setNow(() => next); setPref(of, next); }} /></Fold>;
}

function Look() {
  const [theme, setTheme] = useState(() => read<ThemeChoice>("dd-theme", "dark"));
  const [accent, setAccent] = useState(() => read<Accent>("dd-accent", "reef"));
  const [light, setLight] = useState(() => { const last = read<Light>("dd-light", "page"); return lights.some(([id]) => id === last) ? last : "page"; });
  const [motion, setMotion] = useState(() => read("dd-motion", true));
  const [seasons, setSeasons] = useState(() => read("dd-seasons", true));
  const dot = (colour: string, id: string) => <i className="swatch" style={{ background: id === "solarized" ? "linear-gradient(135deg,#002b36 50%,#b58900 50%)" : colour }} />;
  const now = accents.find(([id]) => id === accent) || accents[0];
  return (
    <section>
      <h2>How it looks</h2>
      <div className="setting theme-row"><b>Theme</b><Segmented label="Theme" value={theme} onChange={(next) => { setTheme(next); write("dd-theme", next); applyLook(); }} options={(["light", "dark", "auto"] as const).map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1), mark: <Icon name={value === "light" ? "sun" : value === "dark" ? "moon" : "auto"} size={16} /> }))} /></div>
      <Fold title="Accent colour" value={<>{dot(now[2], now[0])}{now[1]}</>}>
        <p>Changes the colours of the whole app and the Home button.</p>
        <Segmented className="swatches" label="Accent colour" value={now[0]} onChange={(next) => { setAccent(next); write("dd-accent", next); applyLook(); }} options={accents.map(([value, label, colour]) => ({ value, label, mark: dot(colour, value) }))} />
      </Fold>
      <Fold title="Light in the water" value={<><i className="light-mark" data-light={light} aria-hidden="true" />{lights.find(([id]) => id === light)![1]}</>}>
        <p>{lights.find(([id]) => id === light)![2]}.</p>
        <Segmented className="swatches lights" label="Light in the water" value={light} onChange={(next) => { setLight(next); write("dd-light", next); shine(); }} options={lights.map(([value, label]) => ({ value, label, mark: <i className="light-mark" data-light={value} aria-hidden="true" /> }))} />
      </Fold>
      <PrefList of="start" name="Open the app on" options={starts} />
      <Fold className="part" title="Movement" value="Bubbles, parties">
        <div className="setting"><span><b>Movement</b><small>Bubbles, and pages that float in</small></span><Switch label="Movement" checked={motion} onChange={(next) => { setMotion(next); write("dd-motion", next); applyLook(); }} /></div>
        <div className="setting"><span><b>Seasons</b><small>Something small on special days, like a hat for the puffer</small></span><Switch label="Seasons" checked={seasons} onChange={(next) => { setSeasons(next); write("dd-seasons", next); }} /></div>
        <Pref of="party" name="Celebrations" about="A small party for a new animal, badge or level. Off tells it in one line" />
      </Fold>
      <Fold className="part" title="Animals" value="Day or night, names">
        <PrefList within of="moment" name="Wildlife starts" options={moments} />
        <Pref of="dutch" name="Dutch names" about="On the card of an animal. Searching in Dutch always works" />
      </Fold>
    </section>
  );
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function ProfilePage({ log }: { log: Log }) {
  const { profile, setProfile } = log;
  const [before, setBefore] = useState(String(profile.before || ""));
  const [born, setBorn] = useState((profile.birthday || "").split("-"));
  const birthday = (month = "", day = "") => { setBorn([month, day]); setProfile({ ...profile, birthday: `${month}-${day}` }); };
  return (
    <section>
      <h2>You</h2>
      <label className="setting field"><span><b>Name</b><small>Only shown on your card in General</small></span><input defaultValue={profile.name} maxLength={40} onBlur={(event) => setProfile({ ...profile, name: event.target.value })} aria-label="Name" /></label>
      <div className="setting"><span><b>Courses of</b><small>For Training in Logs, each with its own courses</small></span><Segmented label="Courses of" value={profile.agency || "padi"} options={[{ value: "padi", label: "PADI" }, { value: "ssi", label: "SSI" }, { value: "both", label: "Both" }]} onChange={(agency) => { const next = { ...profile }; delete next.agency; setProfile(agency === "padi" ? next : { ...next, agency }); }} /></div>
      {(profile.agency === "both" ? ["padi", "ssi"] as const : [profile.agency || "padi"] as const).map((one) => <label className="setting field" key={one}><span><b>{names[one]} diver number</b><small>If you like. Never in a picture you share</small></span><input defaultValue={profile.numbers?.[one]} maxLength={40} autoComplete="off" onBlur={(event) => setProfile({ ...profile, numbers: { ...profile.numbers, [one]: event.target.value } })} aria-label={`${names[one]} diver number`} /></label>)}
      <div className="setting field"><span><b>Birthday</b><small>For a small surprise. No year needed</small></span><span className="day"><select aria-label="Day of your birthday" value={born[1] || ""} onChange={(event) => birthday(born[0], event.target.value)}><option value="">–</option>{Array.from({ length: 31 }, (_, one) => String(one + 1).padStart(2, "0")).map((day) => <option key={day} value={day}>{Number(day)}</option>)}</select><select aria-label="Month of your birthday" value={born[0] || ""} onChange={(event) => birthday(event.target.value, born[1])}><option value="">–</option>{months.map((month, one) => <option key={month} value={String(one + 1).padStart(2, "0")}>{month}</option>)}</select></span></div>
      <label className="setting field"><span><b>Dives before this app</b><small>New dives are numbered on from here</small></span><input inputMode="numeric" className="short" value={before} placeholder="0" onChange={(event) => setBefore(event.target.value.replace(/\D/g, "").slice(0, 5))} onBlur={() => setProfile({ ...profile, before: Number(before) })} aria-label="Dives before this app" /></label>
    </section>
  );
}

function LogsPage({ log }: { log: Log }) {
  const [calendar, setCalendar] = useState(() => read("dd-calendar", false));
  const [story, setStory] = useState(() => read("dd-story", true));
  const [small, setSmall] = useState(startsSmall);
  const [up, setUp] = useState(() => read("dd-trips-up", false));
  return (
    <section>
      <h2>Your logbook</h2>
      <Fold className="part" title="Trips" value={`${small ? "Compact" : "Large"}, ${up ? "oldest" : "latest"} first`}>
        <div className="setting"><span><b>Size</b><small>How they start. The button in the search bar of Logs switches</small></span><Segmented label="Size" value={small ? "small" : "large"} options={[{ value: "large", label: "Large" }, { value: "small", label: "Compact" }]} onChange={(next) => { setSmall(next === "small"); startTrips(next === "small"); }} /></div>
        <div className="setting"><span><b>First in line</b><small>In your list of trips</small></span><Segmented label="First in line" value={up ? "old" : "new"} options={[{ value: "new", label: "Latest" }, { value: "old", label: "Oldest" }]} onChange={(next) => { setUp(next === "old"); write("dd-trips-up", next === "old"); }} /></div>
      </Fold>
      <Fold className="part" title="Extra views" value={[story && "Dive again", calendar && "Calendar"].filter(Boolean).join(", ") || "None"}>
        <div className="setting"><span><b>Dive again</b><small>Open a dive screen by screen. Off opens your logbook straight away</small></span><Switch label="Dive again" checked={story} onChange={(next) => { setStory(next); write("dd-story", next); }} /></div>
        <div className="setting"><span><b>Calendar</b><small>A year at a glance, as a third view</small></span><Switch label="Calendar" checked={calendar} onChange={(next) => { setCalendar(next); write("dd-calendar", next); }} /></div>
      </Fold>
      <Fold className="part" title="A new dive" value={`Asks ${fields.filter(([id]) => log.shown.includes(id)).length} of ${fields.length}`}>
        <Pref of="stop" name="Start with a safety stop" about="Already switched on in a new dive. You can still change it" />
        <p className="hint">The dive site and the date are always there. Turning something off never deletes what you wrote before.</p>
        {fields.map(([id, name]) => <div className="setting tight" key={id}><b>{name}</b><Switch label={name} checked={log.shown.includes(id)} onChange={(on) => log.setShown(on ? [...log.shown, id] : log.shown.filter((one) => one !== id))} /></div>)}
      </Fold>
    </section>
  );
}

type InstallEvent = Event & { prompt: () => Promise<unknown> };
let install: InstallEvent | null = null;
window.addEventListener("beforeinstallprompt", (event) => { event.preventDefault(); install = event as InstallEvent; });

function SyncCard({ log, sync }: { log: Log; sync: Sync }) {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [wrong, setWrong] = useState("");
  const [choosing, setChoosing] = useState(false);
  const { email, status } = sync;
  const close = () => { setOpen(false); setSent(false); setChoosing(false); setWrong(""); };
  const ask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password") as string;
    const byLink = ((event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value === "link";
    if (!byLink && !password) return setWrong("Fill in your password, or ask for a link.");
    setBusy(true);
    const refused = byLink ? await sync.signIn(address.trim()) : await sync.withPassword(address.trim(), password);
    setBusy(false);
    setWrong(refused);
    if (refused) return;
    if (byLink) setSent(true);
    else { close(); log.say("Signed in. Your dives are syncing"); }
  };
  const choose = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password") as string;
    setBusy(true);
    const refused = await sync.setPassword(password);
    setBusy(false);
    setWrong(refused);
    if (!refused) { close(); log.say("Your password is saved"); }
  };
  return (
    <>
      <button type="button" className="setting" onClick={() => setOpen(true)}><span><b>Sync</b><small>{email ? status : "Sign in to have your dives on every device"}</small></span><em>›</em></button>
      {open && <Popup title={choosing ? "Choose a password" : "Sync"} onClose={close}>
        {email && choosing ? <form className="sign-in" onSubmit={choose}><p>From then on you sign in with it, without an email. Another app with the same account may ask you to sign in again, with this password.</p><input type="email" name="email" value={email} readOnly hidden autoComplete="username" /><input type="password" name="password" required minLength={8} placeholder="At least 8 characters" aria-label="New password" autoComplete="new-password" />{wrong && <p role="alert">{wrong}</p>}<button type="submit" className="primary" disabled={busy}>{busy ? "One moment…" : "Save password"}</button></form>
          : email ? <><p>Signed in as {email}</p><p className="hint" role="status">{status}</p><button type="button" className="plain" onClick={() => setChoosing(true)}>Choose a password</button><div className="actions"><button type="button" className="plain" onClick={() => { void sync.signOut(); close(); log.say("Signed out. Your dives stay on this device"); }}>Sign out</button><button type="button" className="primary" disabled={sync.busy} onClick={() => void sync.syncNow()}>Sync now</button></div></>
          : sent ? <><p role="status">Check your email. The link in it opens DeepDive and signs you in.</p><button type="button" className="primary" onClick={close}>Okay</button></>
            : <form className="sign-in" onSubmit={ask}><p>Then your dives are kept in your database too.</p><input type="email" name="email" required value={address} placeholder="Your email" aria-label="Your email" autoComplete="username" onChange={(event) => setAddress(event.target.value)} /><input type="password" name="password" placeholder="Your password" aria-label="Your password" autoComplete="current-password" />{wrong && <p role="alert">{wrong}</p>}<button type="submit" className="primary" disabled={busy}>{busy ? "One moment…" : "Sign in"}</button><button type="submit" className="plain" value="link" disabled={busy}>Email me a link instead</button></form>}
      </Popup>}
    </>
  );
}

function DataPage({ log, sync }: { log: Log; sync: Sync }) {
  const [asking, setAsking] = useState(false);
  const [writing, setWriting] = useState<"" | "dives" | "animals" | "courses" | "guess" | "sites">("");
  const [saw, setSaw] = useState("");
  const own = log.dives.filter((dive) => !dive.example).length;
  return (
    <section>
      <h2>Your data</h2>
      <p className="hint">{own > 0 && `${own} ${own === 1 ? "dive" : "dives"}. `}{keeps ? sync.email ? "Your dives are on this device and in your database. Without internet everything still works." : "Everything stays on this device, so make a backup now and then." : "This is a preview: what you log here is gone once you close it."}</p>
      {sync.on && <SyncCard log={log} sync={sync} />}
      <Fold className="part" title="Backup" value={log.backedUp ? spellDate(log.backedUp) : "None yet"}>
        <button type="button" className="setting" onClick={() => void log.backup()}><span><b>Download backup</b><small>All your dives in one file</small></span><em>↓</em></button>
        <label className="setting file"><span><b>Restore a backup</b><small>Adds what is missing, and deletes nothing</small></span><em>↑</em>
        <input type="file" accept="application/json,.json" onChange={(event) => { const input = event.target; const file = input.files?.[0]; if (file) void file.text().then((text) => { const found = readBackup(text); if (found) void log.restore(found); else log.say("That is not a DeepDive backup"); input.value = ""; }); }} /></label>
      </Fold>
      <Fold className="part" title="Add with AI" value="Dives, animals">
        <button type="button" className="setting" onClick={() => setWriting("dives")}><span><b>Let AI fill in your dives</b><small>From screenshots of another app, or your paper logbook</small></span><em>›</em></button>
        <button type="button" className="setting" onClick={() => setWriting("guess")}><span><b>Which animal was this?</b><small>Describe it, or use a photo, and choose from a few</small></span><em>›</em></button>
        <button type="button" className="setting" onClick={() => setWriting("animals")}><span><b>New animals</b><small>With their biology and a drawing. You check them first</small></span><em>›</em></button>
        <button type="button" className="setting" onClick={() => setWriting("sites")}><span><b>Your dive sites</b><small>How deep, the best season, and what lives there</small></span><em>›</em></button>
        <button type="button" className="setting" onClick={() => setWriting("courses")}><span><b>New courses and modules</b><small>For Training, also the advanced ones</small></span><em>›</em></button>
      </Fold>
      <Fold className="part" title="This device" value="Install, examples">
        <button type="button" className="setting" onClick={() => { if (install) void install.prompt(); else log.say("Open the menu of your browser and choose Add to Home screen"); }}><span><b>Install the app</b><small>Its own icon, and it works offline</small></span><em>›</em></button>
        <div className="setting"><span><b>Example dives</b><small>Invented, to look around with. Not in a backup</small></span><Switch label="Example dives" checked={log.examples} onChange={(on) => { if (on) log.showExamples(); else log.dropExamples(); }} /></div>
        <div className="setting"><span><b>Delete everything</b><small>{sync.email ? "From this device. Your database keeps it" : "All dives and settings. It can’t be undone"}</small></span><button type="button" className="plain danger" onClick={() => setAsking(true)}>Delete</button></div>
      </Fold>
      {writing === "dives" && <AiImport log={log} close={() => setWriting("")} />}
      {writing === "animals" && <AiAnimals log={log} close={() => setWriting("")} />}
      {writing === "sites" && <AiSites log={log} close={() => setWriting("")} />}
      {writing === "guess" && <AiGuess choose={(name) => { setWriting(""); setSaw(name); }} close={() => setWriting("")} />}
      {saw && <SawForm log={log} name={saw} close={() => setSaw("")} />}
      {writing === "courses" && <AiCourses log={log} close={() => setWriting("")} />}
      {asking && <Popup title="Delete everything?" onClose={() => setAsking(false)}><p>{own ? `${own} ${own === 1 ? "dive" : "dives"} and your settings will be gone from this device.` : "Your settings will be gone from this device."}</p>{own > 0 && <button type="button" className="plain" onClick={log.backup}>Download a backup first</button>}<div className="actions"><button type="button" className="plain danger" onClick={log.deleteAll}>Delete</button><button type="button" className="primary" onClick={() => setAsking(false)}>Keep it</button></div></Popup>}
    </section>
  );
}

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0].toUpperCase()).join("");
type Found = { label: string; page: PageId; element: HTMLElement };

export function Settings({ log, sync }: { log: Log; sync: Sync }) {
  const [page, setPage] = useState<PageId>(() => { const stored = read<string>("dd-settings-page", "general"); return pages.find(([id]) => id === stored)?.[0] || "general"; });
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<Found[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const goTo = useRef<HTMLElement | null>(null);
  const open = (id: PageId) => { setPage(id); write("dd-settings-page", id); };
  const at = pages.findIndex(([id]) => id === page);
  useDepth(at, pages.length);
  const swipe = useTabSwipe((by) => { const next = pages[at + by]; if (next) open(next[0]); });

  // The search reads the settings as they are drawn, so it can't fall behind them.
  useEffect(() => {
    const wanted = query.trim().toLowerCase();
    setFound(!wanted || !root.current ? [] : [...root.current.querySelectorAll<HTMLElement>(".setting, .fold:not(.part)")].flatMap((element) => {
      const where = element.closest<HTMLElement>("[data-page]")?.dataset.page as PageId;
      return element.textContent!.toLowerCase().includes(wanted) ? [{ label: element.querySelector("b")?.textContent || "", page: where, element }] : [];
    }));
  }, [query]);
  useEffect(() => {
    const element = goTo.current;
    if (!element) return;
    goTo.current = null;
    for (let part = element.closest("details"); part; part = part.parentElement?.closest("details") || null) part.open = true;
    element.scrollIntoView({ block: "center" });
    (element.matches("button") ? element : element.querySelector<HTMLElement>("input, button, summary"))?.focus({ preventScroll: true });
  });

  const { name, level } = log.profile;
  const best = agenciesNow().flatMap((one) => bestOf(log.dives, log.groups, one) || []).sort(higher)[0];
  const content: Record<PageId, ReactNode> = {
    general: <>
      <button type="button" className="profile-card" onClick={() => open("profile")}>{name ? <span className="initials" aria-hidden="true">{initials(name)}</span> : <img src={logo} alt="" />}<span><b>{name || "Add your name"}</b><small>{best ? best.course.name : level || "On this device"}</small></span></button>
      <Search value={query} onChange={setQuery} label="Search settings" />
      {query.trim() && <div className="rows results">{found.map((one, index) => <button type="button" className="row" key={index} onClick={() => { goTo.current = one.element; open(one.page); setQuery(""); }}><b>{one.label}</b><em>{pages.find(([id]) => id === one.page)![1]} ›</em></button>)}{!found.length && <p className="hint">No setting matches. Try another word.</p>}</div>}
      <section className="quick"><h2>Quick links</h2>{LINKS.map(([label, url]) => <a href={url} target="_blank" rel="noreferrer" key={label}>{label} <span aria-hidden="true">↗</span></a>)}</section>
      <footer className="credits"><Puffer say={log.say} find={log.find} birthday={log.profile.birthday} /><div>Built by</div><strong>AnnuhFloor</strong><div className="social">{SOCIAL.map(([label, url], index) => <span key={label}>{index > 0 && <i aria-hidden="true">·</i>}<a href={url} target="_blank" rel="noreferrer">{label}</a></span>)}</div><p>Thanks for diving with me.<br /><a href="https://buymeacoffee.com/annuhfloor" target="_blank" rel="noreferrer">Buy me a coffee</a></p></footer>
    </>,
    profile: <ProfilePage key={log.restored} log={log} />, look: <Look />, logs: <LogsPage log={log} />, data: <DataPage log={log} sync={sync} />,
  };
  return (
    <section className="page settings">
      <header className="head"><h1>Settings</h1></header>
      <VersionBar />
      <div ref={root} {...swipe}>
        <div className="folder-tabs" role="tablist" aria-label="Settings pages" onKeyDown={(event) => { const by = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0; if (!by) return; const next = pages[(at + by + pages.length) % pages.length][0]; open(next); document.getElementById(`tab-${next}`)?.focus(); }}>
          {pages.map(([id, label]) => <button type="button" role="tab" key={id} id={`tab-${id}`} aria-selected={page === id} aria-controls={`page-${id}`} tabIndex={page === id ? 0 : -1} onClick={() => open(id)}>{label}</button>)}
        </div>
        {pages.map(([id]) => <div role="tabpanel" key={id} id={`page-${id}`} aria-labelledby={`tab-${id}`} data-page={id} hidden={page !== id}>{content[id]}</div>)}
      </div>
    </section>
  );
}
