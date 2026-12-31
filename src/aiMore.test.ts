import { afterEach, expect, test } from "vitest";
import { animalPrompt, coursePrompt, readAnimals, readCourses } from "./aiMore";
import { aboutOf, factsOf } from "./facts";
import { change, cleanKind, setKinds } from "./kinds";
import { cleanSvg, svgUrl } from "./svg";
import { extrasNow, modulesNow, setExtras } from "./training";
import { everyAnimal, pictureOf } from "./wildlife";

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
