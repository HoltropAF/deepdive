import { cleanDive, cleanGroup, today, type Dive, type Group } from "./dives";
import { cleanKind, type Kind } from "./kinds";
import { cleanSighting, tidy, type Sighting } from "./sightings";
import { isPhoto, type Photo } from "./photos";
import { cleanProfile, type Profile } from "./settings";

export type Backup = { dives: Dive[]; groups: Group[]; animals: Kind[]; sightings: Sighting[]; profile: Profile; photos: Photo[]; skipped: number };

// Until 0.19 there was one card called "Sea turtle", and it was about the green turtle.
export const nameTurtles = (dive: Dive): Dive => (dive.animals.some((name) => /^sea turtle$/i.test(name)) ? { ...dive, animals: dive.animals.map((name) => (/^sea turtle$/i.test(name) ? "Green turtle" : name)) } : dive);

export const makeBackup = (dives: Dive[], groups: Group[], animals: Kind[], sightings: Sighting[], profile: Profile, photos: Photo[] = []) =>
  JSON.stringify({ app: "deepdive", version: 3, made: new Date().toISOString(), profile, animals, sightings, groups: groups.filter((group) => !group.example), dives: dives.filter((dive) => !dive.example), ...(photos.length && { photos }) }, null, 1);

export function readBackup(text: string): Backup | null {
  try {
    const found = JSON.parse(text) as { app?: unknown; version?: unknown; sightings?: unknown; dives?: unknown; groups?: unknown; animals?: unknown; profile?: unknown; photos?: unknown };
    if (found?.app !== "deepdive" || !Array.isArray(found.dives)) return null;
    const read = found.dives.map(cleanDive).filter((dive) => dive !== null);
    const dives = found.version === 3 ? read : read.map(nameTurtles);
    const groups = (Array.isArray(found.groups) ? found.groups : []).map(cleanGroup).filter((group) => group !== null);
    const animals = (Array.isArray(found.animals) ? found.animals : []).map(cleanKind).filter((kind) => kind !== null);
    const sightings = tidy((Array.isArray(found.sightings) ? found.sightings : []).map(cleanSighting).filter((one) => one !== null));
    const photos = (Array.isArray(found.photos) ? found.photos : []).filter((one): one is Photo => /^[\w-]{6,60}$/.test(one?.name) && isPhoto(one?.data)).map(({ name, data }) => ({ name, data }));
    return { dives, groups, animals, sightings, photos, profile: cleanProfile(found.profile), skipped: found.dives.length - dives.length };
  } catch {
    return null;
  }
}

export function saveFile(text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  link.download = `deepdive-backup-${today()}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
