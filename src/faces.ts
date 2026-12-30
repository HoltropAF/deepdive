// Which face everyone gets. The first 60 are the ones from before, so nobody changes: four kinds of hair, and then four more.
import { cardId, isPassing, type Card } from "./cards";
import { plain } from "./names";

export const pick = (name: string, many: number) => [...plain(name)].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7) % many;
const OLD = 60;
export const LOOKS = 140;
export function faceOf(look: number) {
  const later = look > OLD, own = later ? look - OLD - 1 : look;
  return { style: (own % 4) + (later ? 4 : 0), hair: own % 5, skin: Math.floor(own / (later ? 20 : 4)) % 4, later };
}
export const nextLook = (look: number) => (look + 9) % LOOKS || LOOKS;
const shape = (look: number) => { const face = faceOf(look); return face.style * 5 + face.hair; };

// A face you chose stays. The others go in the order you met them, so someone new never changes someone you know.
export function facesOf(buddies: Array<{ name: string; card?: Card; dives: Array<{ date: string }> }>) {
  const faces = new Map<string, number>(), taken = new Set<number>();
  const give = (name: string, look: number) => { faces.set(cardId("buddy", name), look); taken.add(shape(look)); };
  const people = buddies.filter((one) => !isPassing(one.name) || one.card?.look);
  for (const one of people) if (one.card?.look) give(one.name, one.card.look);
  const met = (one: (typeof people)[number]) => one.dives.at(-1)?.date || "9";
  for (const one of people.filter((other) => !other.card?.look).sort((a, b) => met(a).localeCompare(met(b)) || plain(a.name).localeCompare(plain(b.name)))) {
    const own = pick(one.name, OLD);
    let look = own;
    for (let tries = 0; tries < LOOKS && taken.has(shape(look)); tries++) look = nextLook(look);
    give(one.name, taken.has(shape(look)) ? own : look);
  }
  return faces;
}
