// The twenty places under water a buddy can be in, when there is no photo of you together.
// Each says where they swim: from the left, from the top, how large, how tilted, and which way.
import { isWreck } from "./badges";
import { cardId, type Card } from "./cards";
import type { Dive } from "./dives";
import { pick } from "./faces";

const files = import.meta.glob<string>("./assets/scenes/*.webp", { eager: true, import: "default", query: "?url" });
type Swim = [x: number, y: number, width: number, tilt: number, left?: boolean];
// `you`: you are there too, a little further away. `pals`: where two animals you met together swim.
export type Scene = { name: string; label: string; image: string; buddy: Swim; you?: Swim; pals: Array<[x: number, y: number]> };
const scene = (name: string, label: string, buddy: Swim, pals: Scene["pals"], you?: Swim): Scene => ({ name, label, image: files[`./assets/scenes/${name}.webp`], buddy, pals, you });
export const scenes: Scene[] = [
  scene("coral-garden", "Coral garden", [170, 52, 150, -6], [[128, 132], [296, 118]]),
  scene("drop-off", "Drop-off", [120, 74, 132, 8], [[214, 140], [142, 30]], [196, 34, 74, 4]),
  scene("sea-fans", "Sea fans", [160, 44, 146, -10], [[196, 122], [302, 74]]),
  scene("kelp-forest", "Kelp forest", [142, 62, 144, -4], [[156, 132], [236, 30]]),
  scene("seagrass", "Seagrass", [182, 40, 142, 4, true], [[150, 96], [292, 100]]),
  scene("wreck", "Wreck", [196, 20, 124, 10], [[146, 64], [306, 158]], [118, 96, 72, 0]),
  scene("cave", "Cave", [150, 56, 136, -5], [[236, 128], [146, 126]]),
  scene("sand", "Sandy bottom", [160, 60, 150, 3], [[190, 146], [292, 104]]),
  scene("jetty", "Under the jetty", [146, 66, 138, -8], [[166, 140], [226, 30]]),
  scene("under-the-boat", "Under the boat", [176, 96, 140, -18], [[134, 76], [300, 60]], [222, 58, 66, -24]),
  scene("night", "Night dive", [104, 34, 138, 12], [[262, 112], [186, 140]]),
  scene("evening", "Evening light", [174, 74, 142, -9], [[136, 120], [298, 38]]),
  scene("lake", "Green lake", [128, 74, 140, 2], [[172, 140], [228, 34]]),
  scene("the-blue", "In the blue", [150, 64, 128, -4], [[170, 134], [296, 126]], [198, 122, 72, -2]),
  scene("pinnacle", "Pinnacle", [112, 52, 142, -8], [[178, 126], [236, 28]]),
  scene("sinkhole", "Sinkhole", [150, 72, 140, -12], [[176, 140], [250, 132]]),
  scene("ice", "Under the ice", [168, 62, 146, 5, true], [[140, 134], [298, 126]]),
  scene("boulders", "Between boulders", [142, 40, 142, 7], [[178, 116], [306, 48]]),
  scene("black-sand", "Black sand", [146, 56, 146, -3], [[176, 134], [298, 36]], [252, 26, 64, -6]),
  scene("sponge-reef", "Sponge reef", [156, 46, 146, -7], [[186, 118], [296, 104]]),
];

// Where a dive was, as far as you wrote that down. The first that fits counts.
const words: Array<[RegExp, string]> = [
  [/cenote|sinkhole/i, "sinkhole"], [/cave|cavern|tunnel|grotto|arch\b/i, "cave"], [/kelp/i, "kelp-forest"], [/sea ?grass/i, "seagrass"], [/black sand|lava|volcan/i, "black-sand"], [/\bwall\b|drop.?off/i, "drop-off"],
  [/pinnacle|sea ?mount/i, "pinnacle"], [/\bice\b/i, "ice"], [/jetty|\bpier\b/i, "jetty"], [/boulder|\brocks\b/i, "boulders"], [/sponge/i, "sponge-reef"], [/\bfans?\b/i, "sea-fans"], [/coral|garden/i, "coral-garden"], [/\bsand/i, "sand"], [/\blake\b|quarry/i, "lake"], [/\bblue\b/i, "the-blue"],
];
export function placeOf(dive?: Dive): string | undefined {
  if (!dive || dive.entry === "pool") return undefined;
  if (dive.night) return "night";
  if (isWreck(dive) || /wreck/i.test(dive.module || "")) return "wreck";
  const named = words.find(([word]) => word.test(dive.place))?.[1];
  if (named) return named;
  if (dive.entry === "lake") return "lake";
  if (dive.temp !== undefined && dive.temp <= 3) return "ice";
  if (dive.entry === "jetty") return "jetty";
  if (dive.time && dive.time >= "17:30") return "evening";
  return dive.entry === "liveaboard" ? "under-the-boat" : undefined;
}

// The places that fit your dives with somebody: nobody is in the dark, at a wreck or under ice who never was there with you.
const always = ["the-blue", "sand", "boulders"];
const reefLife = /clownfish|anthias|parrotfish|butterflyfish|angelfish|surgeonfish|lionfish|sweetlips|triggerfish|damselfish|hawksbill/i;
const grassLife = /seahorse|pipefish|green turtle|dugong|manatee/i;
function fits(dive: Dive): string[] {
  const named = placeOf(dive), found = words.filter(([word]) => word.test(dive.place)).map(([, name]) => name), meets = (kind: RegExp) => dive.animals.some((name) => kind.test(name));
  if (named) found.push(named);
  if (dive.entry === "boat" || dive.entry === "liveaboard") found.push("under-the-boat");
  if (dive.entry === "jetty") found.push("jetty");
  if (dive.time && dive.time >= "17:30" && dive.entry !== "pool") found.push("evening");
  if (/reef|coral/i.test(dive.place) || meets(reefLife)) found.push("coral-garden", "sea-fans", "sponge-reef", ...((dive.depth || 0) >= 18 ? ["drop-off", "pinnacle"] : []));
  if (meets(grassLife)) found.push("seagrass");
  return found;
}
export function placesFor(dives: Dive[]): number[] {
  const all = new Set([...always, ...dives.flatMap(fits)]);
  return scenes.flatMap((scene, index) => (all.has(scene.name) ? [index] : []));
}

// A scene you chose stays. Otherwise it follows your last dive together, so it changes now and then.
// When that says nothing, or somebody else is there already, it is an earlier dive, or another place that fits. The dives come newest first.
export function scenesOf(buddies: Array<{ name: string; card?: Card; dives: Dive[] }>) {
  const chosen = new Map<string, number>(), used = scenes.map(() => 0);
  const at = (place?: string) => scenes.findIndex((scene) => scene.name === place);
  // Gives everyone who has none yet the place this finds for them.
  const give = (find: (one: (typeof buddies)[number]) => number) => { for (const one of buddies) { const id = cardId("buddy", one.name); if (chosen.has(id)) continue; const index = find(one); if (index >= 0) { chosen.set(id, index); used[index]++; } } };
  give((one) => (one.card?.scene ? (one.card.scene - 1) % scenes.length : -1));
  // Whoever was on the same dive shares a night or a wreck. Anything else is for one.
  give((one) => { const last = placeOf(one.dives[0]); return last && (last === "night" || last === "wreck" || !used[at(last)]) ? at(last) : -1; });
  give((one) => at(one.dives.map(placeOf).find((name) => name && !used[at(name)])));
  give((one) => { const own = placesFor(one.dives), least = Math.min(...own.map((index) => used[index])), start = pick(one.name, own.length); return own.map((_, step) => own[(start + step) % own.length]).find((index) => used[index] === least)!; });
  return chosen;
}
