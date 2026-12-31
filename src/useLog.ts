// The one place where the log is read and changed.
import { pref } from "./prefs";
import { rememberFound } from "./atlas";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { earned, levelOf, markOf } from "./badges";
import { byDate, cleanDive, cleanGroup, fill, merge, met, numbered, strip, type Dive, type Group } from "./dives";
import { exampleDives, exampleGroups } from "./examples";
import { cleanSighting, sighting, tidy, type Sighting } from "./sightings";
import { cleanProfile, firstFields, moves, type Field, type Profile } from "./settings";
import { keeps, protect, read, wipe, write } from "./storage";
import { setAgency, setExtras } from "./training";
import { change, cleanKind, kindOf, realNames, setKinds, type Kind } from "./kinds";
import type { Item, Of } from "./sync";
import { piecesOf } from "./kits";
import { dropPhotos, keepPhotos, photoNames, photoOf, wipePhotos } from "./photos";
import { cardId, mergeCards, peopleOf, type Card, type CardKind, type SiteAbout } from "./cards";
import { knownNames, plain, settle, type Named } from "./names";
import { secrets } from "./secrets";
import { makeBackup, nameTurtles, saveFile, type Backup } from "./backup";

// Something to celebrate: animals you never met before, and a level or a badge.
export type Party = { id: number; animals: string[]; hoped?: number; prize?: { mark: string; title: string; text: string } };
export type Toast = { text: string; undo?: () => void };
export type Log = ReturnType<typeof useLog>;

const list = <T,>(key: string, clean: (raw: unknown) => T | null) => read<unknown[]>(key, []).map(clean).filter((one) => one !== null);
const load = {
  kinds: () => list("dd-animals", cleanKind),
  sightings: () => list("dd-sightings", cleanSighting),
  dives: () => {
    const dives = list("dd-dives", cleanDive).map((dive) => ({ ...dive, animals: realNames(dive.animals) }));
    if (read("dd-turtles", false)) return dives;
    const named = dives.map(nameTurtles);
    if (write("dd-dives", named)) write("dd-turtles", true);
    return named;
  },
  groups: () => list("dd-groups", cleanGroup),
  profile: () => cleanProfile(read("dd-profile", {})),
};

export function useLog() {
  const [kinds, setKindsState] = useState(() => { const own = load.kinds(); setKinds(own); return own; });
  const [sightings, setSightings] = useState(load.sightings);
  const [all, setAll] = useState(load.dives);
  const [groups, setGroups] = useState(load.groups);
  const [profile, setProfileState] = useState(load.profile);
  rememberFound(profile.found);
  const [shown, setShownState] = useState<Field[]>(() => read("dd-asks", firstFields));
  const [backedUp, setBackedUp] = useState(() => read("dd-backup", ""));
  const [toast, setToast] = useState<Toast | null>(null);
  const [party, setParty] = useState<Party | null>(null);
  // Counts the restored backups, so the fields under Profile show what came back.
  const [restored, setRestored] = useState(0);
  const timer = useRef(0);
  const latest = useRef(all);
  const latestGroups = useRef(groups);
  const latestKinds = useRef(kinds);
  const latestSightings = useRef(sightings);
  const latestProfile = useRef(profile);

  const say = useCallback((text: string, undo?: () => void) => {
    window.clearTimeout(timer.current);
    setToast({ text, undo });
    timer.current = window.setTimeout(() => setToast(null), undo ? 6000 : 2600);
  }, []);
  const hush = () => setToast(null);

  // False when the browser had no room; the log on screen then stays what is really saved.
  const keep = (next: Dive[], nextGroups = latestGroups.current) => {
    const full = () => { say("Not saved: the storage of this browser is full."); return false; };
    if (nextGroups !== latestGroups.current && !write("dd-groups", nextGroups)) return full();
    if (!write("dd-dives", next)) { write("dd-groups", latestGroups.current); return full(); }
    latest.current = next;
    latestGroups.current = nextGroups;
    setAll(next);
    setGroups(nextGroups);
    return true;
  };
  const keepKinds = (next: Kind[]) => {
    if (!write("dd-animals", next)) { say("Not saved: the storage of this browser is full."); return false; }
    latestKinds.current = next;
    setKinds(next);
    setKindsState(next);
    return true;
  };
  const keepSightings = (next: Sighting[]) => {
    if (!write("dd-sightings", next)) { say("Not saved: the storage of this browser is full."); return false; }
    latestSightings.current = next;
    setSightings(next);
    return true;
  };
  // Everything together, or nothing.
  const keepAll = (next: { dives?: Dive[]; kinds?: Kind[]; groups?: Group[]; sightings?: Sighting[] }) => {
    const [kindsBefore, seenBefore] = [latestKinds.current, latestSightings.current];
    if (next.kinds && !keepKinds(next.kinds)) return false;
    if (next.sightings && !keepSightings(next.sightings)) { keepKinds(kindsBefore); return false; }
    if (keep(next.dives || latest.current, next.groups)) return true;
    keepKinds(kindsBefore);
    keepSightings(seenBefore);
    return false;
  };
  const groupOf = (id: string) => latestGroups.current.find((group) => group.id === id);

  const filled = (list: Dive[]) => list.map((dive) => fill(dive, groupOf(dive.group)));
  const pointsOf = (list: Dive[]) => list.length + profile.before + met(list, latestSightings.current).length;

  const firstTimes = (before: Dive[], seen: Sighting[]) => { const had = new Set(met(before, seen).map((one) => one.name.toLowerCase())); return met(latest.current, latestSightings.current).map((one) => one.name).filter((name) => !had.has(name.toLowerCase())); };

  const spelled = <T extends Partial<Record<Named, string>>>(from: T, id: string): T => {
    const [dives, all] = [filled(latest.current).filter((one) => one.id !== id), latestGroups.current.filter((one) => one.id !== id)];
    return { ...from, ...Object.fromEntries((["place", "area", "school", "buddy"] as const).filter((key) => from[key]).map((key) => { const known = knownNames(dives, all, key); return [key, key === "buddy" ? peopleOf(from.buddy!).map((name) => settle(name, known)).join(", ") : settle(from[key]!, known)]; })) };
  };
  const save = (dive: Dive) => {
    const [before, seenBefore] = [latest.current, latestSightings.current];
    const had = earned(filled(latest.current), latestSightings.current, new Map(latestGroups.current.map((one) => [one.id, one.name])));
    const levelBefore = levelOf(pointsOf(latest.current)).at;
    const isNew = !latest.current.some((one) => one.id === dive.id);
    const group = groupOf(dive.group);
    // A name you used before keeps its spelling. What is the same as in the group follows the group.
    const next = { ...strip(spelled(dive, dive.id), group), group: group?.id || "", changed: Date.now() };
    // An example you change becomes a dive of your own.
    delete next.example;
    // So does its group, which otherwise would leave with the other examples.
    const nextGroups = group?.example ? latestGroups.current.map((one) => { if (one !== group) return one; const own = { ...one }; delete own.example; return own; }) : undefined;
    if (!keep([...latest.current.filter((one) => one.id !== dive.id), next], nextGroups)) return false;
    // A name you write down again on purpose is no longer another name for something else.
    if (next.animals.some((name) => kindOf(name)?.is)) keepKinds(latestKinds.current.map((one) => (one.is && next.animals.some((name) => name.toLowerCase() === one.id) ? { id: one.id, changed: Date.now() } : one)));
    protect();
    // A new badge or level is worth telling.
    const fresh = earned(filled(latest.current), latestSightings.current, new Map(latestGroups.current.map((one) => [one.id, one.name]))).filter((name) => !had.includes(name));
    const level = levelOf(pointsOf(latest.current));
    const newcomers = firstTimes(before, seenBefore);
    const up = level.at > levelBefore;
    const celebrate = moves() && pref("party") && Boolean(newcomers.length || fresh.length || up);
    // One you hoped for: that makes it a little more special, and it can go from the list.
    const hopes = latestProfile.current.hopes || [], hoped = newcomers.filter((name) => hopes.includes(name));
    if (hoped.length) setProfile({ ...latestProfile.current, hopes: hopes.filter((name) => !hoped.includes(name)) });
    if (celebrate) setParty({ id: Date.now(), animals: newcomers, hoped: hoped.length, ...(up ? { prize: { mark: `buoy:${level.at + 1}`, title: `Level ${level.at + 1}`, text: "You reached the next buoy" } } : fresh.length ? { prize: { mark: markOf(fresh[0]), title: fresh[0], text: fresh.length > 1 ? `A new badge, and ${fresh.length - 1} more` : "A new badge" } } : {}) });
    if (keeps && !celebrate && (fresh.length || up)) { say(level.at > levelBefore ? `Level ${level.at + 1}!${fresh.length ? ` And a new badge: ${fresh[0]}` : ""}` : `New ${fresh.length === 1 ? "badge" : "badges"}: ${fresh.slice(0, 2).join(" and ")}${fresh.length > 2 ? `, and ${fresh.length - 2} more` : ""}`); return true; }
    say(keeps ? (isNew ? "Dive logged" : "Changes saved") : "Logged, but this preview forgets it when you close it");
    return true;
  };
  const remove = ({ id }: Dive) => {
    const dive = latest.current.find((one) => one.id === id);
    // Badges and medals are counted from the dives, so what only this dive earned goes with it.
    const all = () => earned(filled(latest.current), latestSightings.current, new Map(latestGroups.current.map((one) => [one.id, one.name])));
    const had = all();
    if (!dive || !keep(latest.current.filter((one) => one.id !== dive.id))) return;
    const now = all(), gone = had.filter((name) => !now.includes(name));
    // Losing one is worth a secret badge of its own. Not for an example, and not when you take it back.
    const counts = gone.length > 0 && !dive.example;
    const count = (by: number) => setProfile({ ...latestProfile.current, tries: (latestProfile.current.tries || 0) + by });
    const first = counts && !latestProfile.current.tries;
    if (counts) count(1);
    say(`Dive deleted${gone.length ? `, and ${gone.length === 1 ? `the badge ${gone[0]}` : `${gone.length} badges`} with it` : ""}${first ? ". But you found a secret one: Trial and error!" : ""}`, () => { if (keep([...latest.current, dive])) { if (counts) count(-1); say("The dive is back"); } });
  };
  const saveGroup = (group: Group) => {
    const next = { ...spelled(group, group.id), changed: Date.now() };
    delete next.example;
    return keep(latest.current, [...latestGroups.current.filter((one) => one.id !== group.id), next]);
  };
  // Puts dives in a group. What they say themselves stays theirs.
  const gather = (ids: string[], id: string) => {
    const group = groupOf(id);
    if (group && keep(latest.current.map((dive) => (ids.includes(dive.id) ? { ...strip(fill(dive, groupOf(dive.group)), group), group: id, changed: Date.now() } : dive)))) say(`${ids.length} ${ids.length === 1 ? "dive" : "dives"} added to ${group.name}`);
  };
  // The dives of a group you delete stay, with everything they had from it.
  const removeGroup = (group: Group) => {
    const [dives, before, seen] = [latest.current, latestGroups.current, latestSightings.current];
    if (keepAll({ sightings: tidy(seen.map((one) => (one.group === group.id ? sighting(one.name, "", Date.now()) : one))), dives: dives.map((dive) => (dive.group === group.id ? { ...fill(dive, group), group: "", changed: Date.now() } : dive)), groups: before.filter((one) => one.id !== group.id) })) say("Group deleted, your dives are still here", () => { if (keepAll({ dives, groups: before, sightings: seen })) say("The group is back"); });
  };
  // Another name, group or home for an animal you typed yourself. When `there`, the new name already exists and the two become one.
  const saveAnimal = (name: string, to: string, settings: Pick<Kind, "group" | "zone">, there: boolean) => {
    const [dives, before, seen] = [latest.current, latestKinds.current, latestSightings.current];
    const now = Date.now();
    const same = (one: string) => one.toLowerCase() === name.toLowerCase();
    const next = change(before, name, to, settings, there, now);
    const renamed = to === name ? dives : dives.map((dive) => (dive.animals.some(same) ? { ...dive, animals: dive.animals.map((one) => (same(one) ? to : one)).filter((one, index, list) => list.findIndex((other) => other.toLowerCase() === one.toLowerCase()) === index), changed: now } : dive));
    if (!keepAll({ dives: renamed, kinds: next, sightings: tidy(seen.map((one) => (same(one.name) ? sighting(to, one.group, now) : one))) })) return false;
    say(to === name ? `${name} saved` : `${name} is now ${to}`, () => { if (keepAll({ dives, kinds: before, sightings: seen })) say("As it was before"); });
    return true;
  };
  // Animals an AI wrote out, once you agreed. Undo takes them away again.
  const addKinds = (list: Kind[]) => {
    const before = latestKinds.current, ids = new Set(list.map((one) => one.id));
    if (!keepAll({ kinds: [...before.filter((one) => !ids.has(one.id)), ...list] })) return false;
    say(`${list.length} ${list.length === 1 ? "animal" : "animals"} added`, () => { if (keepAll({ kinds: before })) say("As it was before"); });
    return true;
  };
  const dropAbout = (name: string) => {
    const before = latestKinds.current, id = name.toLowerCase();
    if (keepAll({ kinds: before.map((one) => { if (one.id !== id) return one; const left = { ...one, changed: Date.now() }; delete left.ai; return left; }) })) say(`${name} is yours again`, () => { if (keepAll({ kinds: before })) say("As it was before"); });
  };
  // You saw them, on a dive you know or somewhere. `from` is a sighting you now know more about.
  const saw = (names: string[], where: { group: string; dive?: string }, from?: Sighting) => {
    const [dives, seen] = [latest.current, latestSightings.current];
    const now = Date.now();
    const rest = seen.filter((one) => one.id !== from?.id);
    const next = where.dive
      ? { sightings: rest, dives: dives.map((dive) => (dive.id === where.dive ? { ...dive, changed: now, animals: [...dive.animals, ...names.filter((name) => !dive.animals.some((one) => one.toLowerCase() === name.toLowerCase()))] } : dive)) }
      : { sightings: tidy([...rest, ...names.map((name) => sighting(name, where.group, now))]) };
    if (!keepAll(next)) return false;
    protect();
    const newcomers = firstTimes(dives, seen);
    if (moves() && newcomers.length) setParty({ id: Date.now(), animals: newcomers });
    say(where.dive ? "Added to that dive" : names.length === 1 ? `${names[0]} counts as met` : `${names.length} animals count as met`, () => { if (keepAll({ dives, sightings: seen })) say("As it was before"); });
    return true;
  };
  const unsee = (one: Sighting) => {
    const seen = latestSightings.current;
    if (keepSightings(seen.filter((other) => other.id !== one.id))) say(`${one.name} removed here`, () => { if (keepSightings(seen)) say("It is back"); });
  };
  // Several dives at once, with the trips and courses they belong to.
  const addAll = (more: Dive[], moreGroups: Group[]) => {
    const [dives, before] = [latest.current, latestGroups.current];
    if (!keepAll({ dives: [...dives, ...more], groups: [...before, ...moreGroups] })) return false;
    protect();
    say(`${more.length} ${more.length === 1 ? "dive" : "dives"} added`, () => { if (keepAll({ dives, groups: before })) say("As it was before"); });
    return true;
  };
  // A card for the Library. `fresh` is one you add by hand: that keeps what is already on it.
  const saveCard = (card: Card, fresh = false) => {
    const now = latestProfile.current, old = now.cards?.find((one) => cardId(one.kind, one.name) === cardId(card.kind, card.name));
    return setProfile({ ...now, cards: mergeCards(now.cards, [{ ...(fresh && !old?.gone ? old : {}), ...card, changed: Date.now() }]) });
  };
  // What an AI wrote about your dive sites. Undo takes it away again.
  const saveSites = (list: Array<{ name: string; about: SiteAbout }>) => {
    const now = latestProfile.current, at = Date.now();
    const cardOf = (name: string) => now.cards?.find((one) => cardId(one.kind, one.name) === cardId("place", name));
    if (!setProfile({ ...now, cards: mergeCards(now.cards, list.map(({ name, about }) => ({ ...cardOf(name), kind: "place" as const, name, about, changed: at }))) })) return false;
    say(`${list.length} ${list.length === 1 ? "dive site" : "dive sites"} filled in`, () => { const { cards } = latestProfile.current; if (setProfile({ ...latestProfile.current, cards: mergeCards(cards, list.map(({ name }) => { const { about: _, ...old } = cardOf(name) || { kind: "place" as const, name }; return { ...old, changed: Date.now() } as Card; })) })) say("As it was before"); });
    return true;
  };
  // Another name for a school, a buddy, a place or a piece of gear, in every dive and trip at once.
  const rename = (kind: CardKind, from: string, to: string) => {
    const keys = ({ school: ["school"], buddy: ["buddy"], place: ["place"], gear: ["suit", "tank", "weight", "gear"] } as const)[kind];
    const changed = <T extends Partial<Record<Named, string>> & { suit?: string; changed: number }>(one: T): T => {
      const next = Object.fromEntries(keys.flatMap((key) => { const old = (one as Record<string, unknown>)[key] as string | undefined; if (!old) return []; const now = kind === "buddy" ? [...new Set(peopleOf(old).map((name) => (plain(name) === plain(from) ? to : name)))].join(", ") : key === "gear" ? piecesOf(old).map((name) => (plain(name) === plain(from) ? to : name)).join(", ") : plain(old) === plain(from) ? to : old; return now === old ? [] : [[key, now]]; }));
      return Object.keys(next).length ? { ...one, ...next, changed: Date.now() } : one;
    };
    const [before, groupsBefore, cardsBefore] = [latest.current, latestGroups.current, latestProfile.current.cards];
    if (!keep(before.map(changed), groupsBefore.map(changed))) return false;
    const old = cardsBefore?.find((one) => cardId(one.kind, one.name) === cardId(kind, from));
    const there = cardsBefore?.find((one) => !one.gone && cardId(one.kind, one.name) === cardId(kind, to));
    const at = Date.now(), same = cardId(kind, from) === cardId(kind, to);
    setProfile({ ...latestProfile.current, cards: mergeCards(cardsBefore, [...(old && !old.gone ? [{ ...old, ...(same ? {} : there), name: to, changed: at }] : []), ...(old && !same ? [{ kind, name: from, changed: at, gone: true as const }] : [])]) });
    say(`Now called ${to}`, () => { if (keep(before, groupsBefore)) { setProfile({ ...latestProfile.current, cards: cardsBefore }); say("The old name is back"); } });
    return true;
  };
  const setProfile = (next: Profile) => { const tidy = cleanProfile(next); if (!write("dd-profile", tidy)) return false; latestProfile.current = tidy; setProfileState(tidy); return true; };

  // A secret badge, the first time you find it.
  const find = useCallback((id: string) => {
    const now = latestProfile.current;
    if (now.secrets?.includes(id) || !setProfile({ ...now, secrets: [...(now.secrets || []), id] })) return;
    say(`Secret badge: ${secrets.find((one) => one.id === id)?.name}!`);
    // eslint-disable-next-line
  }, [say]);

  // Another open tab may have saved something: what is stored counts, not what this one remembers.
  const reread = useCallback(() => {
    if (!keeps) return;
    const newer = <T,>(ref: { current: T }, found: T, show: (next: T) => void) => { if (JSON.stringify(found) !== JSON.stringify(ref.current)) { ref.current = found; show(found); } };
    newer(latestKinds, load.kinds(), (next) => { setKinds(next); setKindsState(next); });
    newer(latestSightings, load.sightings(), setSightings);
    newer(latestGroups, load.groups(), setGroups);
    newer(latest, load.dives(), setAll);
    newer(latestProfile, load.profile(), setProfileState);
  }, []);
  useEffect(() => { window.addEventListener("storage", reread); return () => window.removeEventListener("storage", reread); }, [reread]);

  // For the sync: the whole log as one list, without the examples, and what comes back from it.
  const snapshot = (): Item[] => {
    reread();
    const me = latestProfile.current;
    const items = (kind: Of, from: Array<{ id: string; example?: true }>) => from.flatMap((one) => (one.example ? [] : [{ kind, id: one.id, data: { ...one } }]));
    return [...items("dive", latest.current), ...items("group", latestGroups.current), ...items("animal", latestKinds.current), ...items("sighting", latestSightings.current), ...(me.name || me.level || me.before || me.birthday || me.secrets || me.tries || me.cards ? [{ kind: "profile" as const, id: "me", data: { ...me } }] : [])];
  };
  const accept = (take: Item[], drop: Item[]) => {
    const mix = <T extends { id: string }>(kind: Of, mine: T[]) => {
      const fresh = take.filter((one) => one.kind === kind);
      const out = new Set([...fresh, ...drop.filter((one) => one.kind === kind)].map((one) => one.id));
      return out.size ? [...mine.filter((one) => !out.has(one.id)), ...fresh.map((one) => one.data as unknown as T)] : undefined;
    };
    if (!keepAll({ dives: mix("dive", latest.current), groups: mix("group", latestGroups.current), kinds: mix("animal", latestKinds.current), sightings: mix("sighting", latestSightings.current) })) return false;
    const mine = take.find((one) => one.kind === "profile");
    if (!mine && !drop.some((one) => one.kind === "profile")) return true;
    setRestored((count) => count + 1);
    return setProfile(cleanProfile(mine?.data));
  };
  const setShown = (next: Field[]) => { if (write("dd-asks", next)) setShownState(next); };

  const examples = all.some((dive) => dive.example);
  const showExamples = () => keep([...latest.current.filter((dive) => !dive.example), ...exampleDives().filter((one) => !latest.current.some((dive) => dive.id === one.id && !dive.example))], [...latestGroups.current.filter((group) => !group.example && !exampleGroups.some((one) => one.id === group.id)), ...exampleGroups.map((group) => latestGroups.current.find((one) => one.id === group.id) || group)]);
  const dropExamples = () => { if (keep(latest.current.filter((dive) => !dive.example), latestGroups.current.filter((group) => !group.example))) say("The examples are gone"); };

  // Every photo that is still needed: those of your dives, and the ones with a buddy.
  const photosOf = () => [...new Set([...latest.current.flatMap((dive) => (dive.example ? [] : dive.photos || [])), ...(latestProfile.current.cards || []).flatMap((card) => card.photo || [])])];
  const backup = async () => {
    const photos = (await Promise.all(photosOf().map(async (name) => ({ name, data: (await photoOf(name)) || "" })))).filter((one) => one.data);
    saveFile(makeBackup(latest.current, latestGroups.current, latestKinds.current, latestSightings.current, latestProfile.current, photos));
    const now = new Date().toISOString().slice(0, 10);
    write("dd-backup", now);
    setBackedUp(now);
  };
  const restore = async (found: Backup) => {
    try { await keepPhotos(found.photos); } catch { say("The photos did not fit on this device"); return; }
    const before = latest.current.length;
    const names = merge(latestKinds.current, found.animals);
    const other = new Map(names.flatMap((one) => (one.is ? [[one.id, one.is] as const] : [])));
    const next = merge(latest.current, found.dives).map((dive) => (dive.animals.some((name) => other.has(name.toLowerCase())) ? { ...dive, animals: [...new Set(dive.animals.map((name) => other.get(name.toLowerCase()) || name))] } : dive));
    if (!keepAll({ dives: next, kinds: names, groups: merge(latestGroups.current, found.groups), sightings: tidy(merge(latestSightings.current, found.sightings).map((one) => sighting(other.get(one.name.toLowerCase()) || one.name, one.group, one.changed))) })) return;
    protect();
    if (!profile.name && !profile.level && !profile.before) { setProfile({ ...found.profile, birthday: profile.birthday || found.profile.birthday, secrets: [...(profile.secrets || []), ...(found.profile.secrets || [])], tries: Math.max(profile.tries || 0, found.profile.tries || 0), cards: mergeCards(profile.cards, found.profile.cards) }); setRestored(restored + 1); }
    else if (found.profile.cards?.length) setProfile({ ...latestProfile.current, cards: mergeCards(latestProfile.current.cards, found.profile.cards) });
    const added = next.length - before;
    say(`${added} ${added === 1 ? "dive" : "dives"} added${found.skipped ? `, ${found.skipped} could not be read` : ""}`);
  };
  const deleteAll = () => { wipe(); void wipePhotos().finally(() => window.location.reload()); };

  // Photos nobody needs any more leave when the app opens, so that Undo still finds them.
  useEffect(() => { void photoNames().then((names) => { const used = new Set(photosOf()); return dropPhotos(names.filter((name) => !used.has(name))); }).catch(() => undefined); }, []);

  // Every screen sees dives with what they follow from their group filled in.
  const dives = useMemo(() => all.map((dive) => fill(dive, groups.find((group) => group.id === dive.group))).sort(byDate).reverse(), [all, groups]);
  const numbers = useMemo(() => numbered(all, profile.before), [all, profile.before]);
  const animals = useMemo(() => met(dives, sightings), [dives, sightings]);
  const everything = [all, groups, kinds, sightings, profile] as const;
  // Whose courses it is about, for everything drawn after this.
  setAgency(profile.agency);
  setExtras(profile.extras);
  return { everything, snapshot, accept, dives, points: dives.length + profile.before + animals.length, groups, sightings, saw, unsee, addAll, find, party, endParty: () => setParty(null), photosOf, saveAnimal, addKinds, dropAbout, kinds, saveCard, saveSites, rename, saveGroup, removeGroup, gather, numbers, animals, profile, setProfile, shown, setShown, save, remove, examples, showExamples, dropExamples, backup, backedUp, restore, restored, deleteAll, toast, say, hush };
}
