// The database of this copy of the app. The address comes from the settings it was built
// with; only the author's own site knows the author's. Without one there is no sync at all.
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Row } from "./sync";
import { keeps } from "./storage";

const author = __OWNER_BUILD__ ? { url: "https://ubphrbaxvqgdmmcaznee.supabase.co", key: "sb_publishable_PlJ9dwQSHOfngxbPXN-waQ_AuQbMmWi" } : { url: "", key: "" };
const url = import.meta.env.VITE_SUPABASE_URL || author.url;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || author.key;
export const hasSync = Boolean(url && key && keeps);
// The author's site makes no new accounts.
export const ownSite = !__OWNER_BUILD__;
export const AUTH = "dd-auth";

let made: Promise<SupabaseClient> | null = null;
// Only fetched by someone who syncs. The first letters of the key make "Delete everything" sign out too.
export const client = () => (made ||= import("@supabase/supabase-js").then(({ createClient }) => createClient(url, key, { auth: { storageKey: AUTH, flowType: "implicit" } })).catch((error) => { made = null; throw error; }));

const TABLE = "deepdive_log", PAGE = 1000, PART = 100;
export async function userOf(db: SupabaseClient) {
  const { data, error } = await db.auth.getSession();
  if (error) throw error;
  return data.session?.user || null;
}

export async function listRows(db: SupabaseClient, uid: string): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db.from(TABLE).select("kind,id,data,deleted").eq("owner_id", uid).neq("kind", "photo").order("kind").order("id").range(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...(data as Row[]));
    if (data.length < PAGE) break;
  }
  // Whoever was signed out meanwhile may have got too little.
  if ((await userOf(db))?.id !== uid) throw new Error("You are signed out");
  return rows;
}

export async function sendRows(db: SupabaseClient, uid: string, rows: Row[], sent: (part: Row[]) => void) {
  for (let from = 0; from < rows.length; from += PART) {
    const part = rows.slice(from, from + PART);
    const { error } = await db.from(TABLE).upsert(part.map(({ kind, id, data, deleted }) => ({ owner_id: uid, kind, id, data, deleted, updated_at: new Date().toISOString() })), { onConflict: "owner_id,kind,id" });
    if (error) throw error;
    sent(part);
  }
}

// Photos travel one by one, apart from the log: they are large, and they never change.
export async function photosThere(db: SupabaseClient, uid: string): Promise<string[]> {
  const names: string[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db.from(TABLE).select("id").eq("owner_id", uid).eq("kind", "photo").order("id").range(from, from + PAGE - 1);
    if (error) throw error;
    names.push(...data.map((row) => String(row.id)));
    if (data.length < PAGE) return names;
  }
}
export async function getPhoto(db: SupabaseClient, uid: string, name: string): Promise<unknown> {
  const { data, error } = await db.from(TABLE).select("data").eq("owner_id", uid).eq("kind", "photo").eq("id", name).maybeSingle();
  if (error) throw error;
  return (data?.data as { image?: unknown } | undefined)?.image;
}
// False when this database was set up before there were photos.
export async function sendPhoto(db: SupabaseClient, uid: string, name: string, image: string): Promise<boolean> {
  const { error } = await db.from(TABLE).upsert({ owner_id: uid, kind: "photo", id: name, data: { image }, deleted: false, updated_at: new Date().toISOString() }, { onConflict: "owner_id,kind,id" });
  if (error?.code === "23514") return false;
  if (error) throw error;
  return true;
}
export async function removePhotos(db: SupabaseClient, uid: string, names: string[]) {
  for (let from = 0; from < names.length; from += PART) {
    const { error } = await db.from(TABLE).delete().eq("owner_id", uid).eq("kind", "photo").in("id", names.slice(from, from + PART));
    if (error) throw error;
  }
}
