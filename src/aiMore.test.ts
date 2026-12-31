import { afterEach, expect, test } from "vitest";
import { animalPrompt, coursePrompt, guessPrompt, readAnimals, readCourses, readGuesses, readSites, sitePrompt } from "./aiMore";
import { cleanCard } from "./cards";
import { fits } from "./components/Fields";
import { dutchOf } from "./dutch";
import { aboutOf, factsOf } from "./facts";
import { change, cleanKind, setKinds } from "./kinds";
import { cleanSvg, svgUrl } from "./svg";
import { extrasNow, modulesNow, setExtras } from "./training";
import { everyAnimal, knownAnimals, pictureOf } from "./wildlife";

const fish = '<svg viewBox="0 0 240 240" width="9"><defs><linearGradient id="b"><stop offset="0" stop-color="#6d7f4a"/></linearGradient></defs><path d="M1 1Z" fill="url(#b)"/><circle cx="1" cy="1" r="2"/></svg>';
const answer = (list: unknown) => `Here you are:\n\`\`\`json\n${JSON.stringify(list)}\n\`\`\`\nCheck the size.`;
afterEach(() => { setKinds([]); setExtras([]); });

test("a drawing only keeps what draws", () => {
  expect(cleanSvg(fish)).toContain('fill="url(#b)"');
  expect(cleanSvg(fish.replace("<circle", '<circle onload="alert(1)" style="x"'))).not.toMatch(/onload|style/);
  for (const bad of ['<script>alert(1)</script>', '<image href="https://x.example/a.png"/>', '<foreignObject><p>hi</p></foreignObject>', "<style>*{}</style>", "<text>hi</text>", '<use href="#b"/>', "<g>"]) expect(cleanSvg(fish.replace("<circle", `${bad}<circle`))).toBe("");
  expect(cleanSvg(fish.replace("url(#b)", "url(https://x.example)"))).not.toContain("example");
  expect([cleanSvg("no drawing"), cleanSvg(undefined), cleanSvg(`<svg viewBox="0 0 1 1">${"<path d='M0 0'/>".repeat(9000)}</svg>`)]).toEqual(["", "", ""]);
  expect(svgUrl(cleanSvg(fish))).not.toMatch(/[()'"<> ]/);
});
test("a new animal gets a card, a picture and a place in the list, but no say in the badges", () => {
  const { animals, there } = readAnimals(answer({ animals: [{ name: "orange-lined triggerfish", latin: "Balistapus undulatus", zone: "reef", group: "nonsense", state: "XX", size: "up to 30 cm", svg: fish }, { name: "Clownfish" }, { name: "Titan triggerfish", latin: "Balistoides viridescens" }] }));
  expect(there).toEqual(["Clownfish", "Titan triggerfish, as Triggerfish"]);
  expect(animals).toHaveLength(1);
  const kind = cleanKind(JSON.parse(JSON.stringify(animals[0].kind)))!;
  expect(kind).toMatchObject({ id: "orange-lined triggerfish", zone: "reef", ai: { name: "Orange-lined triggerfish", latin: "Balistapus undulatus" } });
  expect(kind).not.toHaveProperty("group");
  setKinds([kind]);
  expect(aboutOf("Orange-lined triggerfish")).toMatchObject({ ai: true, state: "NE", size: "up to 30 cm" });
  expect(factsOf("Orange-lined triggerfish")).toBeUndefined();
  expect(pictureOf("Orange-Lined Triggerfish")).toMatch(/^data:image\/svg/);
  expect(everyAnimal()).toContain("Orange-lined triggerfish");
  expect(aboutOf("Clownfish")).not.toHaveProperty("ai");
  // Its card moves along with a new name.
  setKinds(change([kind], "Orange-lined triggerfish", "Big trigger", {}, false, 1));
  expect(aboutOf("Big trigger")?.latin).toBe("Balistapus undulatus");
});
test("new courses and modules join the lists of their own", () => {
  const { extras, there } = readCourses(answer({ courses: [{ name: "Tec 40", agency: "PADI", kind: "course", to: 40 }, { name: "Reef survey", agency: "padi", kind: "module" }, { name: "Wreck", agency: "padi", kind: "module" }] }));
  expect(there).toEqual(["Wreck"]);
  setExtras(extras);
  expect(modulesNow("padi")).toContain("Reef survey");
  expect(modulesNow("ssi")).not.toContain("Reef survey");
  expect(extrasNow("padi").find((one) => one.course)).toMatchObject({ name: "Tec 40", to: 40 });
});
test("an answer with nothing in it says so", () => {
  expect(() => readAnimals("Sorry, I can't")).toThrow("nothing to add");
  expect(() => readCourses(answer({ courses: [] }))).toThrow("no list");
  expect(animalPrompt(["Sea snake"])).toContain("Sea snake");
  expect(coursePrompt("PADI")).toContain("I dive with PADI");
});
test("a guess becomes the name the app has for that kind", () => {
  const found = readGuesses(answer({ matches: [{ name: "Titan triggerfish", latin: "Balistoides viridescens", why: "Big", check: "Moustache" }, { name: "triggerfish" }, { name: "sea krait", latin: "Laticauda colubrina" }] }));
  expect(found.map((one) => one.name)).toEqual(["Triggerfish", "Sea krait"]);
  expect(guessPrompt("yellow", "Bali", "12")).toMatch(/yellow[\s\S]*Bali[\s\S]*12 m/);
});
test("dive sites only take what you asked about", () => {
  const { sites, other } = readSites(answer({ sites: [{ name: "white rock", depth: "5 to 22 m", season: "", nonsense: "x" }, { name: "Elsewhere", depth: "9 m" }, { name: "Twins" }] }), ["White Rock", "Twins"]);
  expect(sites).toEqual([{ name: "White Rock", about: { depth: "5 to 22 m" } }]);
  expect(other).toEqual(["Elsewhere"]);
  expect(cleanCard({ kind: "place", name: "White Rock", about: sites[0].about })).toMatchObject({ about: { depth: "5 to 22 m" } });
  expect(cleanCard({ kind: "buddy", name: "Sam", about: sites[0].about })).not.toHaveProperty("about");
  expect(sitePrompt(["Twins, Thailand"])).toContain("Twins, Thailand");
});
test("Dutch names find an animal, and only for animals the app knows", () => {
  expect(["schildpad", "zeepaard", "walvishaai", "inktvis", "naaktslak"].map((word) => knownAnimals.filter((name) => fits(name, word)).length)).toEqual([7, 2, 1, 4, 5]);
  expect([dutchOf("Whale shark"), dutchOf("Seahorse")]).toEqual(["Walvishaai", undefined]);
  expect(knownAnimals.filter((name) => dutchOf(name) && dutchOf(name)!.toLowerCase() === factsOf(name)!.latin.toLowerCase())).toEqual([]);
});
