import { kindOf } from "./kinds";

// Animals that look related to a diver: a group, not always one family in biology. Two or more of one group in the same part of the reef share a spot in Wildlife.
// It looks at the words in a name, so a "Nurse shark" you type yourself finds its family too.
const families: Array<[title: string, names: RegExp]> = [
  ["Gobies", /\bgob(y|ies)\b/i],
  ["Sharks", /shark|hammerhead|wobbegong/i],
  ["Rays", /\brays?\b|stingray|manta|mobula/i],
  ["Clownfish", /clown ?fish|anemone ?fish/i],
  ["Puffers and porcupinefish", /puffer|porcupine ?fish|burr ?fish|balloon ?fish/i],
  ["Butterflyfish", /butterfly ?fish|banner ?fish/i],
  ["Surgeonfish", /surgeon ?fish|\btangs?\b|unicorn ?fish/i],
  ["Lionfish and scorpionfish", /(lion|scorpion|stone) ?fish/i],
  ["Angelfish", /angel ?fish/i], ["Triggerfish", /trigger ?fish/i], ["Parrotfish", /parrot ?fish/i], ["Groupers", /grouper/i], ["Boxfish", /(box|cow|trunk) ?fish/i],
  ["Eels", /\beels?\b|\bmorays?\b/i],
  ["Seahorses and pipefish", /sea ?horse|pipe ?fish|sea ?dragon/i],
  ["Sea turtles", /turtle/i], ["Dolphins", /dolphin|porpoise/i], ["Jellyfish", /jelly/i],
  ["Cephalopods", /octopus|cuttlefish|squid|nautilus/i],
  ["Sea slugs", /slug|nudibranch|leaf sheep|sea bunny|spanish (dancer|shawl)/i],
  ["Shrimps", /shrimp/i], ["Crabs", /\bcrabs?\b/i], ["Lobsters", /lobster/i],
  ["Sea stars", /(sea ?|star)(star|fish)\b/i], ["Sea urchins", /urchin/i], ["Sea cucumbers", /sea ?cucumber/i],
  ["Barracudas", /barracuda/i], ["Wrasses", /wrasse/i], ["Damselfish", /damsel|sergeant major|chromis/i], ["Blennies", /blenn(y|ies)/i], ["Snappers", /snapper/i], ["Grunts and sweetlips", /\bgrunts?\b|sweet ?lips/i], ["Jacks", /\bjacks?\b|trevally/i],
  ["Squirrelfish and soldierfish", /(squirrel|soldier) ?fish/i], ["Goatfish", /goat ?fish/i], ["Frogfish", /(frog|angler) ?fish/i], ["Toadfish", /toad ?fish/i], ["Spadefish and batfish", /(spade|bat) ?fish/i],
  ["Flatfish", /flounder|flat ?fish|\bsole\b|turbot/i], ["Whales", /\bwhales?\b/i], ["Worms", /\bworms?\b|bristleworm/i], ["Clams", /\bclams?\b/i],
];
export const familyNames = families.map(([title]) => title).sort();
export const guessFamily = (name: string) => families.find(([, names]) => names.test(name))?.[0];
// What you chose yourself comes first. An empty group means it swims alone.
export const familyOf = (name: string) => (kindOf(name)?.group ?? guessFamily(name)) || undefined;
