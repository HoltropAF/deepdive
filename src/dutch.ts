// The Dutch names of the animals, for their card. Looked up by Latin name at Wikidata and the Dutch Wikipedia, in December 2026.
// An animal without one there has none here either.
import { aboutOwn } from "./kinds";

const table: Record<string, string> = {
  "Clownfish": "Driebandanemoonvis", "Pufferfish": "Witgevlekte kogelvis", "Green turtle": "Soepschildpad", "Hawksbill turtle": "Karetschildpad",
  "Loggerhead turtle": "Dikkopschildpad", "Leatherback turtle": "Lederschildpad", "Olive ridley turtle": "Warana", "Kemp's ridley turtle": "Kemps zeeschildpad",
  "Flatback turtle": "Platrugzeeschildpad", "Butterflyfish": "Halfmaanvlindervis", "Moray eel": "Reuzenmurene", "Manta ray": "Reuzenmanta",
  "Blue tang": "Picassodoktersvis", "Anthias": "Rode vlagbaars", "Reef shark": "Witpuntrifhaai", "Nudibranch": "Naaktkieuwige zeenaaktslakken",
  "Spanish dancer": "Spaanse danseres", "Sea star": "Zeesterren", "Jellyfish": "Oorkwal", "Octopus": "Grote blauwe octopus",
  "Lionfish": "Gewone koraalduivel", "Grouper": "Nassautandbaars", "Barracuda": "Grote barracuda", "Crab": "Krabben",
  "Cleaner shrimp": "Pacifische poetsgarnaal", "Sea urchin": "Zee-egels", "Dolphin": "Tuimelaar", "Whale shark": "Walvishaai",
  "Garden eel": "Gevlekte buisaal", "Triggerfish": "Blauwvintrekkervis", "Bannerfish": "Gewone wimpelvis", "Spadefish": "Langvinvleermuisvis",
  "Cowfish": "Langhoornkoffervis", "Clark's anemonefish": "Zwarte anemoonvis", "Porcupinefish": "Gestippelde egelvis", "Blue-spotted ray": "Blauwgespikkelde pijlstaartrog",
  "Hammerhead": "Geschulpte hamerhaai", "Blacktip reef shark": "Zwartpuntrifhaai", "Nurse shark": "Verpleegsterhaai", "Tiger shark": "Tijgerhaai",
  "Bull shark": "Stierhaai", "Blue shark": "Blauwe haai", "Angel shark": "Zee-engel", "Wobbegong": "Franjebakerhaai",
  "Walking shark": "Indonesische gespikkelde epaulethaai", "Bumphead parrotfish": "Bultkoppapegaaivis", "Mandarinfish": "Blauwe mandarijnpitvis", "Blue-ringed octopus": "Grote blauwring-octopus",
  "Ornate wrasse": "Pauwlipvis",
};
// Everyday words that only help you find them.
const words: Record<string, string[]> = {
  zeepaardje: ["Seahorse", "Pygmy seahorse"], papegaaivis: ["Parrotfish"], inktvis: ["Octopus", "Cuttlefish", "Squid", "Blue-ringed octopus"], zeekat: ["Cuttlefish"], pijlinktvis: ["Squid"], trompetvis: ["Trumpetfish"], schorpioenvis: ["Scorpionfish"], keizersvis: ["Angelfish"],
  pijlstaartrog: ["Stingray"], adelaarsrog: ["Eagle ray"], duivelsrog: ["Devil ray"], kreeft: ["Lobster"], zeekomkommer: ["Sea cucumber"], doktersvis: ["Surgeonfish"], platvis: ["Flounder"], hengelaarsvis: ["Frogfish"], naaktslak: ["Nudibranch", "Sea bunny", "Spanish shawl", "Leaf sheep", "Spanish dancer"], dolfijn: ["Dolphin"], paddenvis: ["Toadfish"],
  zeeschildpad: ["Green turtle", "Hawksbill turtle", "Loggerhead turtle", "Leatherback turtle", "Olive ridley turtle", "Flatback turtle"], "onechte karetschildpad": ["Loggerhead turtle"], mosselkreeftje: ["Ostracod"],
};
const names = new Map(Object.entries(table).map(([name, dutch]) => [name.toLowerCase(), dutch]));
export const dutchOf = (name: string) => names.get(name.toLowerCase()) || aboutOwn(name)?.dutch;
export const dutchWords = (name: string) => Object.entries(words).flatMap(([word, list]) => (list.includes(name) ? word : []));
