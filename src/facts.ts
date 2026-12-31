// What the card of an animal tells. A name such as "Pufferfish" covers many kinds, so each card is about one that divers often meet.
// Looked up in December 2026 at FishBase, SeaLifeBase, the IUCN Red List as they quote it, museums and Wikipedia.
import { aboutOwn } from "./kinds";
export const states = { LC: "Least concern", NT: "Near threatened", VU: "Vulnerable", EN: "Endangered", CR: "Critically endangered", DD: "Too little is known", NE: "Not assessed yet" } as const;
// The same in plain words, after what the IUCN Red List means by them.
export const meanings: Record<keyof typeof states, string> = { LC: "Not at risk of dying out right now", NT: "Not at risk yet, but close to it", VU: "At high risk of dying out in the wild", EN: "At very high risk of dying out in the wild", CR: "At extremely high risk of dying out in the wild", DD: "Nobody knows enough about it to say", NE: "Nobody has worked out yet how it is doing" };
type State = keyof typeof states;
export type Facts = { sort: string; kind: string; latin: string; where: string; size: string; depth: string; state: State; fact: string };

const IP = "Indian and Pacific Ocean";
const WA = "Caribbean and western Atlantic";
const table: Record<string, [sort: string, kind: string, latin: string, where: string, size: string, depth: string, state: State, fact: string]> = {
  "Clownfish": ["Fish", "Ocellaris clownfish", "Amphiprion ocellaris", IP, "up to 11 cm", "1 to 15 m", "LC", "This is Nemo. There are 28 kinds of anemonefish, and all of them live with an anemone."],
  "Pufferfish": ["Fish", "White-spotted puffer", "Arothron hispidus", `${IP}, Red Sea`, "up to 50 cm", "1 to 50 m", "LC", "It fills itself with water when it is scared, and it is poisonous to eat."],
  "Green turtle": ["Reptile", "Green turtle", "Chelonia mydas", "Warm seas around the world", "about 1 m", "mostly shallow water", "LC", "Good news: it went from endangered to least concern in October 2025, after decades of protection."],
  "Hawksbill turtle": ["Reptile", "Hawksbill turtle", "Eretmochelys imbricata", "Warm seas around the world", "shell about 90 cm", "mostly above 30 m", "CR", "Its narrow, hooked beak reaches into cracks for sponges, its main food. The plates of its shell overlap like roof tiles."],
  "Loggerhead turtle": ["Reptile", "Loggerhead turtle", "Caretta caretta", "Atlantic, Indian and Pacific Ocean, Mediterranean", "shell about 90 cm", "0 to 233 m", "VU", "Named after its big head. Its strong jaws crush crabs and shells."],
  "Leatherback turtle": ["Reptile", "Leatherback turtle", "Dermochelys coriacea", "Every ocean, also cold water", "shell up to 2 m", "0 to 1,230 m", "VU", "The biggest turtle, and the only one without a hard shell: it has leathery skin with seven ridges."],
  "Olive ridley turtle": ["Reptile", "Olive ridley turtle", "Lepidochelys olivacea", "Warm seas around the world", "shell about 60 cm", "0 to 200 m", "VU", "Thousands of females can come ashore together to lay their eggs. It is called an arribada."],
  "Kemp's ridley turtle": ["Reptile", "Kemp's ridley turtle", "Lepidochelys kempii", "Gulf of Mexico and western Atlantic", "shell 60 to 65 cm", "mostly above 50 m", "CR", "It is the only sea turtle that usually lays its eggs by day, nearly all of them on beaches in one part of Mexico."],
  "Flatback turtle": ["Reptile", "Flatback turtle", "Natator depressus", "Northern Australia and nearby seas", "shell about 90 cm", "mostly above 60 m", "DD", "Its young never leave for the open ocean, as those of other sea turtles do. They stay near the coast."],
  "Leaf sheep": ["Sea slug", "Leaf sheep", "Costasiella kuroshimae", "Western Pacific, from Thailand to Japan", "5 to 10 mm", "shallow water", "NE", "It keeps the green parts of the algae it eats, and lives on sunlight for a while."],
  "Butterflyfish": ["Fish", "Raccoon butterflyfish", "Chaetodon lunula", IP, "up to 20 cm", "mostly above 30 m", "LC", "Most butterflyfish are busy by day, but this one comes out at night. It often swims in pairs."],
  "Moray eel": ["Fish", "Giant moray", "Gymnothorax javanicus", IP, "up to 3 m", "0 to 50 m", "LC", "It has a second set of jaws in its throat that shoots forward to pull its prey in."],
  "Manta ray": ["Ray", "Oceanic manta ray", "Mobula birostris", "Warm seas around the world", "up to 7 m wide", "often near the surface", "EN", "A third kind of manta, the Atlantic one, only got its name in 2025."],
  "Blue tang": ["Fish", "Palette surgeonfish", "Paracanthurus hepatus", IP, "up to 31 cm", "2 to 40 m", "LC", "This is Dory. It is a surgeonfish, with a sharp spine on both sides of its tail."],
  "Anthias": ["Fish", "Sea goldie", "Pseudanthias squamipinnis", `${IP}, Red Sea`, "up to 15 cm", "0 to 55 m", "LC", "One male lives with up to ten females. When he is gone, the leading female turns into a male."],
  "Reef shark": ["Shark", "Whitetip reef shark", "Triaenodon obesus", IP, "about 1.6 m", "mostly 8 to 40 m", "VU", "It can breathe while lying still, so by day you often find it resting on the sand or in a cave."],
  "Nudibranch": ["Sea slug", "About 3,000 kinds", "Nudibranchia", "Seas around the world", "4 mm to 60 cm", "tide pools to over 700 m", "NE", "Some keep the stinging cells of the animals they eat, and use them for their own defence."],
  "Sea bunny": ["Sea slug", "Sea bunny", "Jorunna parva", IP, "1 to 2.5 cm", "shallow water", "NE", "The ears are not ears: it smells with them. The fur is made of tiny stiff bumps."],
  "Spanish dancer": ["Sea slug", "Spanish dancer", "Hexabranchus sanguineus", `${IP}, Red Sea`, "often 20 to 30 cm", "1 to 50 m", "NE", "One of the biggest sea slugs. When it swims, its red edge swirls like a flamenco skirt. A study from 2023 counts five kinds."],
  "Spanish shawl": ["Sea slug", "Spanish shawl", "Flabellinopsis iodinea", "Pacific coast, Canada to the Galápagos", "3 to 6 cm", "0 to 40 m", "NE", "It eats small animals called hydroids, and swims away by bending from side to side."],
  "Sea star": ["Echinoderm", "About 1,900 kinds", "Asteroidea", "Every ocean", "mostly 12 to 24 cm", "shore to 6,000 m", "NE", "It can grow a lost arm back. Most have five arms, but one Antarctic kind can have over fifty."],
  "Jellyfish": ["Jellyfish", "Moon jellyfish", "Aurelia aurita", "North Atlantic, Baltic and Black Sea", "5 to 40 cm wide", "often near the surface", "NE", "It is about 95% water, and it has no brain, no heart and no blood. Moon jellies elsewhere turned out to be other kinds."],
  "Nautilus": ["Mollusc", "Chambered nautilus", "Nautilus pompilius", IP, "shell up to 20 cm", "100 to 600 m", "NE", "It comes up from the deep at sunset. Trade in its shell is controlled all over the world."],
  "Octopus": ["Mollusc", "Day octopus", "Octopus cyanea", `${IP}, Red Sea`, "arms up to 80 cm", "0 to 150 m", "LC", "Most octopuses hunt at night. This one is out by day, so it is the one divers often meet."],
  "Cuttlefish": ["Mollusc", "Broadclub cuttlefish", "Ascarosepion latimanus", IP, "body up to 50 cm", "0 to 30 m", "DD", "The second biggest cuttlefish in the world. There are more than 120 kinds."],
  "Squid": ["Mollusc", "Bigfin reef squid", "Sepioteuthis lessoniana", IP, "body up to 40 cm", "0 to 100 m", "DD", "It may well be several kinds that look the same. Nobody is sure yet."],
  "Seahorse": ["Fish", "Spotted seahorse", "Hippocampus kuda", IP, "up to 30 cm", "mostly 0 to 8 m", "VU", "The father carries the babies. There are about 46 kinds of seahorse."],
  "Lionfish": ["Fish", "Red lionfish", "Pterois volitans", `${IP}. Not at home in the Caribbean`, "up to 46 cm", "2 to 55 m, sometimes far deeper", "LC", "In the Caribbean it is an intruder that eats the young reef fish, so divers there hunt it."],
  "Parrotfish": ["Fish", "Stoplight parrotfish", "Sparisoma viride", WA, "up to 64 cm", "3 to 50 m", "LC", "It bites the reef and poops sand. Big kinds make at least 90 kilos of it a year."],
  "Angelfish": ["Fish", "Queen angelfish", "Holacanthus ciliaris", WA, "up to 45 cm", "1 to 70 m", "LC", "The blue spot on its forehead looks like a crown. That is how it got its name."],
  "Trumpetfish": ["Fish", "Trumpetfish", "Aulostomus", "Warm seas around the world", "60 to 100 cm", "0 to 120 m", "LC", "It hunts by hiding behind a parrotfish. Apart from us, it is the only animal known to use another one as cover."],
  "Scorpionfish": ["Fish", "Spotted scorpionfish", "Scorpaena plumieri", WA, "up to 45 cm", "1 to 70 m", "LC", "It has twelve venomous spines on its back, and it looks just like a rock. Mind your knees."],
  "Grouper": ["Fish", "Nassau grouper", "Epinephelus striatus", WA, "up to 1.2 m", "mostly shallow reefs", "CR", "They gather in big groups to lay eggs, and that made them far too easy to catch."],
  "Barracuda": ["Fish", "Great barracuda", "Sphyraena barracuda", "Warm seas around the world", "up to 2 m", "mostly 3 to 30 m", "LC", "It is thought to reach 58 kilometres an hour in a short sprint."],
  "Stingray": ["Ray", "Southern stingray", "Hypanus americanus", WA, "up to 1.5 m wide", "0 to 53 m", "NT", "Females grow more than twice as wide as males, which stop at about 67 cm."],
  "Eagle ray": ["Ray", "Ocellated eagle ray", "Aetobatus ocellatus", IP, "up to 3 m wide", "often near the surface", "EN", "The eagle ray in the Atlantic looks much the same, but it is a different kind."],
  "Lobster": ["Crustacean", "Caribbean spiny lobster", "Panulirus argus", WA, "up to 45 cm", "0 to 90 m", "DD", "It has no big claws. It scares others off with its long, spiny antennae."],
  "Crab": ["Crustacean", "About 7,000 kinds", "Brachyura", "Every ocean, rivers and land", "a few mm to 4 m across", "shore to deep sea", "NE", "The biggest is the Japanese spider crab: almost 4 metres from claw to claw."],
  "Cleaner shrimp": ["Crustacean", "Skunk cleaner shrimp", "Lysmata amboinensis", `${IP}, Red Sea`, "5 to 6 cm", "2 to 40 m", "NE", "It waves its white antennae to invite fish, and then eats the parasites off them."],
  "Sea urchin": ["Echinoderm", "About 950 kinds", "Echinoidea", "Every ocean", "mostly 3 to 10 cm", "shore to 5,000 m", "NE", "Some can live for more than a hundred years."],
  "Sea cucumber": ["Echinoderm", "Leopard sea cucumber", "Bohadschia argus", IP, "about 36 cm, up to 60 cm", "0 to 30 m", "LC", "When you bother it, it shoots sticky threads out of its bottom."],
  "Dolphin": ["Mammal", "Bottlenose dolphin", "Tursiops truncatus", "Warm and mild seas around the world", "up to 3.8 m", "comes up to breathe", "LC", "Every dolphin has its own whistle, much like a name, and answers when it hears it."],
  "Whale shark": ["Shark", "Whale shark", "Rhincodon typus", "Warm seas, but not the Mediterranean", "up to 18 m", "mostly 0 to 100 m", "EN", "The biggest fish in the world. It has been followed down to 1,928 metres."],
  "Garden eel": ["Fish", "Spotted garden eel", "Heteroconger hassi", `${IP}, Red Sea`, "up to 40 cm", "7 to 45 m", "LC", "They live in groups of up to hundreds, and all sink into the sand when you come close."],
  "Triggerfish": ["Fish", "Titan triggerfish", "Balistoides viridescens", IP, "up to 75 cm", "1 to 50 m", "LC", "It guards its nest, and the space above it in the shape of a cone. Swim away sideways, not up."],
  "Bannerfish": ["Fish", "Longfin bannerfish", "Heniochus acuminatus", IP, "up to 25 cm", "2 to 75 m", "LC", "It has a double: the schooling bannerfish. The snout of this one is slightly longer."],
  "Spadefish": ["Fish", "Longfin batfish", "Platax teira", IP, "up to 70 cm", "3 to 25 m", "LC", "Young ones have very long fins and stay in shallow, sheltered water."],
  "Cowfish": ["Fish", "Longhorn cowfish", "Lactoria cornuta", IP, "up to 46 cm", "mostly 1 to 50 m", "LC", "It lives in a hard box of bone, and lets poison into the water when it is stressed."],
  "Surgeonfish": ["Fish", "Lined surgeonfish", "Acanthurus lineatus", IP, "up to 38 cm", "mostly 1 to 3 m", "LC", "It is named after the knife on both sides of its tail. In this one it is venomous too."],
  "Clark's anemonefish": ["Fish", "Clark's anemonefish", "Amphiprion clarkii", IP, "up to 15 cm", "1 to 60 m", "LC", "The least picky anemonefish: it lives with all ten anemones that anemonefish use."],
  "Flounder": ["Fish", "Flowery flounder", "Bothus mancus", IP, "up to 51 cm", "3 to 150 m", "LC", "Its right eye moves to the left side as it grows up. It can change colour in eight seconds."],
  "Porcupinefish": ["Fish", "Spot-fin porcupinefish", "Diodon hystrix", "Warm seas around the world", "about 40 cm, up to 91 cm", "2 to 50 m", "LC", "Its spines lie flat until it blows itself up. By day it hides under ledges and in caves."],
  "Blue-spotted ray": ["Ray", "Blue-spotted ribbontail ray", "Taeniura lymma", `${IP}, Red Sea`, "about 35 cm wide", "mostly 0 to 20 m", "LC", "The blue spots are a warning: there is a venomous spine on its tail."],
  "Electric clam": ["Mollusc", "Electric flame scallop", "Ctenoides ales", IP, "up to 9 cm", "mostly 5 to 20 m", "NE", "It is not electric at all. It flicks a mirror-like edge in and out, so fast that it seems to flash."],
  "Ostracod": ["Crustacean", "Sea firefly", "Cypridinidae", "Caribbean, for the light show", "about a sesame seed", "shallow water", "NE", "Males draw patterns of light to find a mate, just after sunset, some days after full moon."],
  "Hammerhead": ["Shark", "Scalloped hammerhead", "Sphyrna lewini", "Warm seas around the world", "up to 4.3 m", "mostly 0 to 25 m", "CR", "Around islands such as Cocos, Galápagos and Malpelo they gather in large schools, most of them females."],
  "Blacktip reef shark": ["Shark", "Blacktip reef shark", "Carcharhinus melanopterus", IP, "up to 2 m", "0 to 75 m, mostly shallow", "VU", "Young ones stay in the shallowest water, probably to keep away from bigger hunters."],
  "Nurse shark": ["Shark", "Nurse shark", "Ginglymostoma cirratum", "Warm parts of the Atlantic", "up to 3 m", "mostly 1 to 35 m", "VU", "By day it rests on the bottom, sometimes piled up with others. At night it sucks up its food."],
  "Tiger shark": ["Shark", "Tiger shark", "Galeocerdo cuvier", "Warm seas around the world", "mostly under 5 m", "mostly 0 to 140 m", "NT", "Its stripes are clearest when it is young, and almost disappear as it grows up."],
  "Bull shark": ["Shark", "Bull shark", "Carcharhinus leucas", "Warm coasts around the world", "up to 4 m", "mostly 1 to 30 m", "VU", "It can live in fresh water too. One was found 3,700 km up the Amazon."],
  "Blue shark": ["Shark", "Blue shark", "Prionace glauca", "Open ocean around the world", "up to 4 m", "mostly 1 to 220 m", "NT", "It lives far from the coast. In warm seas it swims deeper, where the water is cooler."],
  "Angel shark": ["Shark", "Angelshark", "Squatina squatina", "Mostly around the Canary Islands now", "up to 2.4 m", "1 to 150 m", "CR", "It looks like a ray, but it is a shark. The Canary Islands are thought to be its last stronghold."],
  "Wobbegong": ["Shark", "Tasselled wobbegong", "Eucrossorhinus dasypogon", "New Guinea, Raja Ampat and northern Australia", "about 1.25 m", "2 to 50 m", "LC", "Its pattern makes it look like the reef. Look under ledges, and watch where you put your hands."],
  "Walking shark": ["Shark", "Raja Ampat epaulette shark", "Hemiscyllium freycineti", "Only Raja Ampat", "up to 72 cm", "0 to 12 m", "NT", "It walks over the reef on its fins. The spot behind its gills has no white ring, unlike that of its Australian relative."],
  "Devil ray": ["Ray", "Sicklefin devil ray", "Mobula tarapacana", "Warm seas around the world", "up to 3.3 m wide", "mostly 0 to 20 m", "CR", "You meet it near the surface, but it has been followed down to 1,896 metres."],
  "Bumphead parrotfish": ["Fish", "Green humphead parrotfish", "Bolbometopon muricatum", IP, "up to 1.3 m", "0 to 40 m", "VU", "It bites off coral with its beak, and one big fish can poop out some 450 kilos of sand a year."],
  "Frogfish": ["Fish", "Giant frogfish", "Antennarius commerson", IP, "up to 45 cm", "mostly above 20 m", "LC", "The first spine of its back fin is a fishing rod (illicium), with a little bait (esca) at the end."],
  "Mandarinfish": ["Fish", "Mandarinfish", "Synchiropus splendidus", "Western Pacific", "up to 7 cm", "1 to 18 m", "LC", "Its blue is real pigment, known from only two animals with a backbone. In others blue is made by how the light reflects."],
  "Blue-ringed octopus": ["Mollusc", "Greater blue-ringed octopus", "Hapalochlaena lunulata", IP, "up to 12 cm", "0 to 20 m", "LC", "Look, never touch: its bite can kill. When it is bothered, its rings flash bright blue."],
  "Ghost pipefish": ["Fish", "Ornate ghost pipefish", "Solenostomus paradoxus", IP, "up to 12 cm", "4 to 35 m", "LC", "Here it is the mother who carries the eggs, in a pouch made of her pelvic fins."],
  "Pygmy seahorse": ["Fish", "Bargibant's pygmy seahorse", "Hippocampus bargibanti", "Western Pacific, on sea fans", "about 2 cm", "mostly 16 to 40 m", "LC", "It lives on a sea fan and looks just like it. Up to 28 pairs have been found on a single one."],
  "Toadfish": ["Fish", "Splendid toadfish", "Sanopus splendidus", "Mexico to Honduras, best known from Cozumel", "up to 24 cm", "8 to 25 m", "EN", "It lives in one small corner of the world, so this is the only sea where you can meet it."],
  "Ornate wrasse": ["Fish", "Ornate wrasse", "Thalassoma pavo", "Eastern Atlantic and Mediterranean", "up to 25 cm", "mostly 1 to 50 m", "LC", "At night it buries itself in the sand to sleep. Females can turn into males (protogynous)."],
};

// A number and its unit stay on one line.
const joined = (text: string) => text.replace(/(\d) (mm|cm|m)\b/g, "$1\u00a0$2");
const facts = new Map(Object.entries(table).map(([name, [sort, kind, latin, where, size, depth, state, fact]]) => [name.toLowerCase(), { sort, kind, latin, where, size: joined(size), depth: joined(depth), state, fact } satisfies Facts]));
export const factsOf = (name: string) => facts.get(name.toLowerCase());
// For its card also what an AI wrote. Badges and numbers only go by what the app looked up.
export const aboutOf = (name: string): (Facts & { ai?: true }) | undefined => {
  const own = factsOf(name) ? undefined : aboutOwn(name);
  return own ? { sort: own.sort || "Animal", kind: own.name, latin: own.latin || "", where: own.where || "", size: own.size || "", depth: own.depth || "", state: (own.state || "NE") as State, fact: own.fact || "", ai: true } : factsOf(name);
};

// The family in biology, named as FishBase and SeaLifeBase do; other lists differ for a few, such as parrotfish. Cards about a whole order or class (sea stars, crabs) have none.
const biology: Record<string, string[]> = {
  Pomacentridae: ["Clownfish", "Clark's anemonefish"],
  Tetraodontidae: ["Pufferfish"],
  Cheloniidae: ["Green turtle", "Hawksbill turtle", "Loggerhead turtle", "Olive ridley turtle", "Kemp's ridley turtle", "Flatback turtle"],
  Dermochelyidae: ["Leatherback turtle"],
  Costasiellidae: ["Leaf sheep"],
  Chaetodontidae: ["Butterflyfish", "Bannerfish"],
  Muraenidae: ["Moray eel"],
  Mobulidae: ["Manta ray", "Devil ray"],
  Acanthuridae: ["Blue tang", "Surgeonfish"],
  Anthiadidae: ["Anthias"],
  Carcharhinidae: ["Reef shark", "Blacktip reef shark", "Bull shark", "Blue shark"],
  Discodorididae: ["Sea bunny"],
  Hexabranchidae: ["Spanish dancer"],
  Flabellinopsidae: ["Spanish shawl"],
  Ulmaridae: ["Jellyfish"],
  Nautilidae: ["Nautilus"],
  Octopodidae: ["Octopus", "Blue-ringed octopus"],
  Sepiidae: ["Cuttlefish"],
  Loliginidae: ["Squid"],
  Syngnathidae: ["Seahorse", "Pygmy seahorse"],
  Scorpaenidae: ["Lionfish", "Scorpionfish"],
  Scaridae: ["Parrotfish", "Bumphead parrotfish"],
  Pomacanthidae: ["Angelfish"],
  Aulostomidae: ["Trumpetfish"],
  Epinephelidae: ["Grouper"],
  Sphyraenidae: ["Barracuda"],
  Dasyatidae: ["Stingray", "Blue-spotted ray"],
  Aetobatidae: ["Eagle ray"],
  Palinuridae: ["Lobster"],
  Lysmatidae: ["Cleaner shrimp"],
  Holothuriidae: ["Sea cucumber"],
  Delphinidae: ["Dolphin"],
  Rhincodontidae: ["Whale shark"],
  Congridae: ["Garden eel"],
  Balistidae: ["Triggerfish"],
  Ephippidae: ["Spadefish"],
  Ostraciidae: ["Cowfish"],
  Bothidae: ["Flounder"],
  Diodontidae: ["Porcupinefish"],
  Limidae: ["Electric clam"],
  Sphyrnidae: ["Hammerhead"],
  Ginglymostomatidae: ["Nurse shark"],
  Galeocerdonidae: ["Tiger shark"],
  Squatinidae: ["Angel shark"],
  Orectolobidae: ["Wobbegong"],
  Hemiscylliidae: ["Walking shark"],
  Antennariidae: ["Frogfish"],
  Callionymidae: ["Mandarinfish"],
  Solenostomidae: ["Ghost pipefish"],
  Batrachoididae: ["Toadfish"],
  Labridae: ["Ornate wrasse"],
};
const biologyOf = new Map(Object.entries(biology).flatMap(([family, names]) => names.map((name) => [name.toLowerCase(), family])));
export const taxonOf = (name: string) => biologyOf.get(name.toLowerCase()) || aboutOwn(name)?.family;
// Only the names of a genus and a species are written in italics.
export const isSpecies = ({ kind, latin }: Facts) => !/^About/.test(kind) && !/idae$/.test(latin);
