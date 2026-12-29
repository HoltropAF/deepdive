// Everything lives in this browser's own storage. When a browser refuses that (some
// previews do), the app still works, but only until it is closed: `keeps` is then false.
const memory = new Map<string, string>();

export const keeps = (() => {
  try {
    localStorage.setItem("dd-probe", "1");
    localStorage.removeItem("dd-probe");
    return true;
  } catch {
    return false;
  }
})();

export function read<T>(key: string, fallback: T): T {
  const raw = keeps ? localStorage.getItem(key) : memory.get(key);
  if (!raw) return fallback;
  try {
    return (JSON.parse(raw) as T) ?? fallback;
  } catch {
    // Keep a copy of unreadable data before anything writes over it.
    // And without it nobody can tell what was deleted, so the next sync brings everything back.
    try { if (keeps) localStorage.removeItem("dd-sync"); if (keeps && !localStorage.getItem(`${key}-unreadable`)) localStorage.setItem(`${key}-unreadable`, raw); } catch { /* full */ }
    return fallback;
  }
}

// False when the browser refuses, for example because its storage is full.
export function write(key: string, value: unknown): boolean {
  const text = JSON.stringify(value);
  if (!keeps) { memory.set(key, text); return true; }
  try {
    localStorage.setItem(key, text);
    return true;
  } catch {
    return false;
  }
}

// Asks the device not to clear the log when it runs out of room. Most browsers decide this without a question.
export function protect() {
  if (keeps) void navigator.storage?.persist?.().catch(() => false);
}

// A private copy of the one-file version can carry a backup inside its page. Each copy
// goes into the log once; of a dive that is already there, the newest wins.
const carried = typeof document === "undefined" ? null : document.getElementById("carried")?.textContent;

export function wipe() {
  memory.clear();
  if (keeps) for (const key of Object.keys(localStorage)) if (key.startsWith("dd-")) localStorage.removeItem(key);
  if (carried) write("dd-carried", carried.length);
}

type Kept = { id: string; changed: number; example?: boolean };
function unpack(text: string) {
  if (read("dd-carried", 0) === text.length) return;
  const found = JSON.parse(text) as { dives: Kept[]; groups: Kept[]; animals?: Kept[]; sightings?: Kept[]; profile: unknown };
  const add = (key: string, extra: Kept[]) => {
    const all = new Map(read<Kept[]>(key, []).filter((one) => !one.example).map((one) => [one.id, one]));
    for (const one of extra) if (!all.has(one.id) || all.get(one.id)!.changed < one.changed) all.set(one.id, one);
    return write(key, [...all.values()]);
  };
  if (!read("dd-profile", null)) write("dd-profile", found.profile);
  if (add("dd-animals", found.animals || []) && add("dd-sightings", found.sightings || []) && add("dd-groups", found.groups) && add("dd-dives", found.dives)) write("dd-carried", text.length);
}
if (carried) unpack(carried);
