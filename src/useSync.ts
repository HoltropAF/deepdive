// Keeps the log on this device and the one in the database the same.
import { useCallback, useEffect, useRef, useState } from "react";
import { isPhoto, keepPhotos, photoNames, photoOf } from "./photos";
import { AUTH, client, getPhoto, hasSync, listRows, ownSite, photosThere, removePhotos, sendPhoto, sendRows, userOf } from "./remote";
import { read, write } from "./storage";
import { keyOf, markOf, plan, type Base } from "./sync";
import type { Log } from "./useLog";

type Kept = { uid: string; base: Base; last: number };
const KEY = "dd-sync";
export type Sync = ReturnType<typeof useSync>;
const signedInBefore = () => Boolean(read<unknown>(AUTH, null));
const OTHER = "This device has the dives of another account. Make a backup, delete everything here, and then sign in.";

const plainly = (error: unknown) => {
  const text = error instanceof Error ? error.message : String((error as { message?: unknown } | null)?.message || error);
  if (/fetch|network|load failed|import/i.test(text)) return "No connection to the database. It tries again by itself.";
  if (/invalid login/i.test(text)) return "That email and password don’t belong together. No password yet? Use the link once, and then choose one here.";
  if (/reauthentication/i.test(text)) return "First sign out, and sign in with a link.";
  if (/jwt|signed out|row-level|permission/i.test(text)) return "Sign out, and sign in again.";
  return text;
};

// After the log itself: what one side has and the other misses. Only once per visit it also
// clears photos no dive has any more, because until then Undo may still bring them back.
let cleared = false;
async function syncPhotos(db: Awaited<ReturnType<typeof client>>, uid: string, wanted: string[]) {
  const [here, there] = [new Set(await photoNames()), new Set(await photosThere(db, uid))];
  for (const name of wanted) {
    if (!here.has(name) && there.has(name)) { const data = await getPhoto(db, uid, name); if (isPhoto(data)) await keepPhotos([{ name, data }]); }
    else if (here.has(name) && !there.has(name)) { const data = await photoOf(name); if (data && !(await sendPhoto(db, uid, name, data))) return false; }
  }
  if (!cleared) { await removePhotos(db, uid, [...there].filter((name) => !wanted.includes(name))); cleared = true; }
  return true;
}

export function useSync(log: Log) {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [online, setOnline] = useState(() => navigator.onLine);
  const [last, setLast] = useState(() => read<Kept | null>(KEY, null)?.last || 0);
  const [noPhotos, setNoPhotos] = useState(false);
  const now = useRef(log);
  now.current = log;
  const running = useRef(false);
  const again = useRef(false);
  const retry = useRef(0);
  const listening = useRef(false);

  const syncNow = useCallback(async () => {
    if (!hasSync || !navigator.onLine || !signedInBefore()) return;
    if (running.current) { again.current = true; return; }
    running.current = true;
    window.clearTimeout(retry.current);
    setBusy(true);
    const work = async () => {
      const db = await client();
      const user = await userOf(db);
      if (!user) return;
      setEmail(user.email || "");
      const rows = await listRows(db, user.id);
      // From here to the saving nothing waits, so nothing can change in between.
      const local = now.current.snapshot();
      const kept = read<Kept | null>(KEY, null);
      if (kept && kept.uid !== user.id) throw new Error(OTHER);
      const next = plan(local, kept?.base || {}, rows);
      if ((next.take.length || next.drop.length) && !now.current.accept(next.take, next.drop)) throw new Error("The storage of this browser is full.");
      const save = (time: number) => write(KEY, { uid: user.id, base: next.base, last: time });
      save(kept?.last || 0);
      await sendRows(db, user.id, next.send, (part) => {
        for (const row of part) next.base[keyOf(row)] = row.deleted ? "" : markOf(row);
        save(kept?.last || 0);
      });
      const time = Date.now();
      save(time);
      setLast(time);
      setNoPhotos(!(await syncPhotos(db, user.id, now.current.photosOf())));
    };
    let wrong = "";
    try {
      // One tab at a time.
      await (navigator.locks ? navigator.locks.request(KEY, work) : work());
    } catch (thrown) {
      wrong = plainly(thrown);
      retry.current = window.setTimeout(() => void syncNow(), 60_000);
    }
    running.current = false;
    setBusy(false);
    setError(wrong);
    if (again.current) { again.current = false; if (!wrong) void syncNow(); }
  }, []);

  // Follows signing in and out, also from another tab.
  const listen = useCallback(async () => {
    const db = await client();
    if (listening.current) return db;
    listening.current = true;
    db.auth.onAuthStateChange((event, session) => {
      setEmail(session?.user.email || "");
      if (session && event === "SIGNED_IN") window.setTimeout(() => void syncNow());
    });
    return db;
  }, [syncNow]);

  useEffect(() => {
    if (!hasSync) return;
    const link = new URLSearchParams(window.location.hash.slice(1));
    if (link.has("error")) {
      window.history.replaceState(window.history.state, "", window.location.pathname);
      now.current.say("That link has expired. Ask for a new one in Settings.");
    }
    const arriving = link.has("access_token");
    const start = async () => {
      if (!arriving && !signedInBefore()) return;
      const user = await userOf(await listen());
      if (arriving) now.current.say(user ? "Signed in. Your dives are syncing" : "That link did not work. Ask for a new one in Settings.");
      setEmail(user?.email || "");
      await syncNow();
    };
    const wake = () => { setOnline(navigator.onLine); if (document.visibilityState === "visible") void start().catch((thrown) => setError(plainly(thrown))); };
    void start().catch((thrown) => setError(plainly(thrown)));
    const events: Array<[EventTarget, string]> = [[window, "online"], [window, "offline"], [document, "visibilitychange"]];
    for (const [target, name] of events) target.addEventListener(name, wake);
    return () => { window.clearTimeout(retry.current); for (const [target, name] of events) target.removeEventListener(name, wake); };
  }, [listen, syncNow]);

  // Sends what you just changed, after a short pause.
  useEffect(() => {
    const timer = window.setTimeout(() => void syncNow(), 1500);
    return () => window.clearTimeout(timer);
  }, [...log.everything, syncNow]);

  // Empty when the email is on its way, and otherwise what went wrong.
  const signIn = async (address: string) => {
    try {
      const { error: refused } = await (await listen()).auth.signInWithOtp({ email: address, options: { shouldCreateUser: ownSite, emailRedirectTo: `${window.location.origin}/` } });
      if (!refused) return "";
      return !ownSite && /signups? not allowed|not found/i.test(refused.message) ? "There is no account with this address." : plainly(refused);
    } catch (thrown) {
      return plainly(thrown);
    }
  };
  const withPassword = async (address: string, password: string) => {
    try {
      const { error: refused } = await (await listen()).auth.signInWithPassword({ email: address, password });
      return refused ? plainly(refused) : "";
    } catch (thrown) {
      return plainly(thrown);
    }
  };
  const setPassword = async (password: string) => {
    try {
      const { error: refused } = await (await listen()).auth.updateUser({ password });
      return refused ? plainly(refused) : "";
    } catch (thrown) {
      return plainly(thrown);
    }
  };
  // Only here: other apps with the same account stay signed in.
  const signOut = async () => { try { await (await listen()).auth.signOut({ scope: "local" }); } finally { setEmail(""); setError(""); } };

  const status = error || (!online ? "Offline. It syncs when you are back." : busy || !last ? "Syncing…" : `Up to date since ${new Date(last).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}${noPhotos ? ". Photos stay on this device until you run database.sql again" : ""}`);
  return { on: hasSync, email, status, wrong: Boolean(error), busy, syncNow, signIn, withPassword, setPassword, signOut };
}
