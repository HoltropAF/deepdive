// What an animal does when you touch it. Most of it is what that animal really does when it is startled, or when it plays.
import { factsOf } from "./facts";
import { read, write } from "./storage";

export type Trick = "puff" | "ink" | "hide" | "bury" | "roll" | "spark" | "colour" | "flick" | "turn" | "wave" | "dash";
const tricks: Array<[RegExp, Trick]> = [
  [/puffer|porcupine/i, "puff"], [/cuttlefish|blue-ringed/i, "colour"], [/octopus|squid/i, "ink"],
  [/clownfish|anemonefish|garden eel|moray|seahorse|pipefish/i, "hide"],
  [/flounder|stingray|blue-spotted ray|angel shark|wobbegong/i, "bury"],
  [/manta|devil ray|eagle ray|turtle|dolphin/i, "roll"], [/clam|ostracod|jelly/i, "spark"],
  [/lobster|shrimp|crab/i, "flick"], [/sea star|urchin|nautilus/i, "turn"], [/nudibranch|bunny|leaf sheep|dancer|shawl|cucumber/i, "wave"],
];
export const trickOf = (name: string): Trick => tricks.find(([test]) => test.test(name))?.[1] || (factsOf(name)?.sort === "Sea slug" ? "wave" : "dash");

// Counts the different animals you startled, for a secret badge.
export function startled(name: string): boolean {
  const names = read<string[]>("dd-tricks", []);
  if (names.length >= 5) return true;
  if (!names.includes(name)) names.push(name);
  write("dd-tricks", names);
  return names.length >= 5;
}
