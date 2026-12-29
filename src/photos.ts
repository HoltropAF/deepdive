// The photos of your dives. They are too large for the storage the log is in, so they have
// their own place in this browser. A dive only knows their names. A photo never changes:
// another picture gets another name.
import { useEffect, useState } from "react";
import { keeps } from "./storage";

export const MOST = 3;
const LARGEST = 280_000;
export type Photo = { name: string; data: string };
export const isPhoto = (data: unknown): data is string => typeof data === "string" && data.length < 400_000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(data);

const memory = new Map<string, string>();
let opened: Promise<IDBDatabase> | null = null;
const open = () => (opened ??= new Promise<IDBDatabase>((resolve, reject) => {
  const request = indexedDB.open("deepdive", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("photos");
  request.onsuccess = () => { request.result.onversionchange = () => { request.result.close(); opened = null; }; resolve(request.result); };
  request.onerror = () => reject(request.error);
}).catch((error) => { opened = null; throw error; }));
async function run<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const step = db.transaction("photos", mode);
    const request = work(step.objectStore("photos"));
    // Only a finished step is really on the device.
    step.oncomplete = () => resolve(request.result);
    step.onerror = step.onabort = () => reject(step.error || new Error("The photo could not be saved"));
  });
}

const waiting = new Set<() => void>();
export async function keepPhotos(photos: Photo[]) {
  for (const { name, data } of photos) {
    if (keeps) await run("readwrite", (store) => store.put(data, name));
    memory.set(name, data);
  }
  if (photos.length) for (const tell of waiting) tell();
}
export async function photoOf(name: string): Promise<string | undefined> {
  if (memory.has(name) || !keeps) return memory.get(name);
  const data = await run("readonly", (store) => store.get(name) as IDBRequest<string | undefined>).catch(() => undefined);
  if (data) memory.set(name, data);
  return data;
}
export const photoNames = async () => (keeps ? (await run("readonly", (store) => store.getAllKeys())).map(String) : [...memory.keys()]);
export async function dropPhotos(names: string[]) {
  for (const name of names) { memory.delete(name); if (keeps) await run("readwrite", (store) => store.delete(name)); }
}
export async function wipePhotos() {
  memory.clear();
  if (keeps) await run("readwrite", (store) => store.clear()).catch(() => undefined);
}

// The pictures with these names, as soon as they are here.
export function usePhotos(names: string[] = []): Photo[] {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const key = names.join();
  useEffect(() => {
    let here = true;
    const look = () => void Promise.all(names.map(async (name) => ({ name, data: (await photoOf(name)) || "" }))).then((found) => { if (here) setPhotos(found.filter((one) => one.data)); });
    look();
    waiting.add(look);
    return () => { here = false; waiting.delete(look); };
    // eslint-disable-next-line
  }, [key]);
  return photos;
}

// Makes a photo small enough to keep and to sync. Drawing it again also leaves out where it was taken.
export async function shrink(file: Blob): Promise<string> {
  const picture = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d")!;
  for (const [side, quality] of [[1280, 0.8], [1280, 0.62], [1024, 0.6], [800, 0.5], [600, 0.4]]) {
    const scale = Math.min(1, side / Math.max(picture.width, picture.height));
    canvas.width = Math.max(1, Math.round(picture.width * scale));
    canvas.height = Math.max(1, Math.round(picture.height * scale));
    pen.fillStyle = "#fff";
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL("image/jpeg", quality);
    if (data.length <= LARGEST) { picture.close(); return data; }
  }
  throw new Error("too large");
}
