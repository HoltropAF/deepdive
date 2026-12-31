// The animals the app knows, each with its picture in ./assets/animals. Any other name you type
// works just as well: it gets its first letter.
import { familyOf } from "./families";
import { aboutOwn, ownAnimals } from "./kinds";
import { svgUrl } from "./svg";

const pictures = import.meta.glob<string>("./assets/animals/*.webp", { eager: true, import: "default", query: "?url" });

const known: Array<[name: string, picture?: string]> = [
  ["Clownfish", "clownfish"], ["Pufferfish", "pufferfish"], ["Green turtle", "green-turtle"], ["Hawksbill turtle", "hawksbill-turtle"], ["Loggerhead turtle", "loggerhead-turtle"], ["Leatherback turtle", "leatherback-turtle"], ["Olive ridley turtle", "olive-ridley-turtle"], ["Kemp's ridley turtle", "kemps-ridley-turtle"], ["Flatback turtle", "flatback-turtle"], ["Leaf sheep", "leaf-sheep"],
  ["Butterflyfish", "butterflyfish"], ["Moray eel", "moray-eel"], ["Manta ray", "manta-ray"], ["Blue tang", "blue-tang"],
  ["Anthias", "anthias"], ["Reef shark", "reef-shark"], ["Nudibranch", "nudibranch"], ["Sea bunny", "sea-bunny"],
  ["Spanish dancer", "spanish-dancer"], ["Spanish shawl", "spanish-shawl"], ["Sea star", "sea-star"], ["Jellyfish", "jellyfish"], ["Nautilus", "nautilus"],
  ["Octopus", "octopus"], ["Cuttlefish", "cuttlefish"], ["Squid", "squid"], ["Seahorse", "seahorse"], ["Lionfish", "lionfish"], ["Parrotfish", "parrotfish"], ["Angelfish", "angelfish"], ["Trumpetfish", "trumpetfish"], ["Scorpionfish", "scorpionfish"], ["Grouper", "grouper"],
  ["Barracuda", "barracuda"], ["Stingray", "stingray"], ["Eagle ray", "eagle-ray"], ["Lobster", "lobster"], ["Crab", "crab"], ["Cleaner shrimp", "cleaner-shrimp"], ["Sea urchin", "sea-urchin"], ["Sea cucumber", "sea-cucumber"], ["Dolphin", "dolphin"], ["Whale shark", "whale-shark"], ["Garden eel", "garden-eel"], ["Triggerfish", "triggerfish"], ["Bannerfish", "bannerfish"], ["Spadefish", "spadefish"], ["Cowfish", "cowfish"], ["Surgeonfish", "surgeonfish"], ["Clark's anemonefish", "anemonefish"], ["Flounder", "flounder"], ["Porcupinefish", "porcupinefish"], ["Blue-spotted ray", "blue-spotted-ray"], ["Electric clam", "electric-clam"], ["Ostracod", "ostracod"],
  ["Hammerhead", "hammerhead"], ["Blacktip reef shark", "blacktip-reef-shark"], ["Nurse shark", "nurse-shark"], ["Tiger shark", "tiger-shark"], ["Bull shark", "bull-shark"], ["Blue shark", "blue-shark"], ["Angel shark", "angel-shark"], ["Wobbegong", "wobbegong"], ["Walking shark", "walking-shark"], ["Devil ray", "devil-ray"], ["Bumphead parrotfish", "bumphead-parrotfish"], ["Frogfish", "frogfish"], ["Mandarinfish", "mandarinfish"], ["Blue-ringed octopus", "blue-ringed-octopus"], ["Ghost pipefish", "ghost-pipefish"], ["Pygmy seahorse", "pygmy-seahorse"], ["Toadfish", "toadfish"], ["Ornate wrasse", "ornate-wrasse"],
];

export const knownAnimals = known.map(([name]) => name);
const pictureOfName = new Map(known.flatMap(([name, picture]) => (picture ? [[name.toLowerCase(), pictures[`./assets/animals/${picture}.webp`]] as const] : [])));
// Whose drawing it is: its own, or that of the first in its family, so "Sea turtle" is never an empty spot.
export const drawnAs = (name: string): string | undefined => {
  if (pictureOfName.get(name.toLowerCase()) || aboutOwn(name)?.svg) return name;
  const family = familyOf(name);
  return family ? known.find(([other, picture]) => picture && familyOf(other) === family)?.[0] : undefined;
};
const drawn = new Map<string, string>();
const ownPicture = (name: string) => { const svg = aboutOwn(name)?.svg; if (!svg) return undefined; if (!drawn.has(svg)) drawn.set(svg, svgUrl(svg)); return drawn.get(svg); };
export const pictureOf = (name: string) => { const as = drawnAs(name); return as && (pictureOfName.get(as.toLowerCase()) || ownPicture(as)); };
// Also the ones you added yourself.
export const everyAnimal = () => [...knownAnimals, ...ownAnimals()];
// Ostracods are too small to see: they are never drawn as animals, only as lights in the dark.
const listed = new Set(knownAnimals.map((name) => name.toLowerCase()));
export const isKnown = (name: string) => listed.has(name.toLowerCase());
export const isLight = (name: string) => /ostracod/i.test(name);
