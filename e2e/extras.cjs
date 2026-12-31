// Photos, sharing, dives from an AI, and the things that are only there for fun. Used by app.cjs.
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");

module.exports = async function extras(browser, address, ok, errors) {
  const c = await browser.newContext({ viewport: { width: 384, height: 832 }, acceptDownloads: true });
  await c.addInitScript(() => { const chance = Math.random; Math.random = () => 0.1 + chance() * 0.9; });
  await c.addInitScript(() => { if (localStorage.getItem("dd-story") === null) localStorage.setItem("dd-story", "false"); });
  const p = await c.newPage();
  p.setDefaultTimeout(6000);
  p.on("pageerror", (error) => errors.push(`extras: ${error.message}`));
  p.on("console", (message) => message.type() === "error" && errors.push(`extras: ${message.text()}`));
  const nav = (name) => p.locator(".bottom-nav").getByText(name).click();
  const saved = async (click) => { const [file] = await Promise.all([p.waitForEvent("download"), click()]); const to = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "deepdive-")), file.suggestedFilename()); await file.saveAs(to); return to; };
  const icon = path.join("public", "icon-512.png");

  await p.goto(address);
  await p.getByText("Log a dive").click();
  const dark = () => p.locator(".dive-down .dark").evaluate((shade) => Number(getComputedStyle(shade).opacity));
  const above = await dark();
  await p.locator(".dive-down .reef").evaluate((reef) => reef.scrollIntoView({ block: "center" }));
  await p.waitForTimeout(200);
  ok("it is light at the surface and darker on the reef", above === 0 && (await dark()) > 0.2);
  await p.getByLabel("Dive site").fill("Photo reef");
  await p.getByLabel("Search, or type any animal").fill("Octopus");
  await p.locator("input[type=file][multiple]").setInputFiles([icon, icon, icon, icon]);
  await p.getByText("At most 3 photos").waitFor();
  await p.getByLabel("Remove photo 3").click();
  ok("no more than three photos, and one can go", (await p.locator(".form .photos span").count()) === 2);
  await p.getByText("Log this dive").click();
  ok("a new animal gets a party", await p.locator(".party").getByText("Octopus").waitFor().then(() => true));
  await p.locator(".log-page .photos img").nth(1).waitFor();
  await p.getByLabel("Photo 1 of 2").click();
  await p.getByRole("button", { name: "Next photo" }).click();
  ok("photos open large", await p.getByRole("heading", { name: "Photo 2 of 2" }).isVisible());
  await p.keyboard.press("Escape");
  await p.getByLabel("Share this dive").click();
  await p.locator(".share-preview.tall img").waitFor();
  const shape = () => p.locator(".share-preview img").evaluate(async (image) => { await image.decode(); return `${image.naturalWidth}x${image.naturalHeight}`; });
  const tall = await shape();
  await p.getByRole("radio", { name: "Square" }).click();
  await p.locator(".share-preview.square img").waitFor();
  await p.getByRole("radio", { name: "Photo 1" }).click();
  await p.waitForFunction(() => document.querySelector(".share-preview img"));
  ok("a dive becomes a picture, in two shapes", tall === "1080x1920" && (await shape()) === "1080x1080");
  ok("and the picture can be saved", /photo-reef\.jpg$/.test(await saved(() => p.getByRole("button", { name: /^Save( picture)?$/ }).click())));
  await p.keyboard.press("Escape");
  await p.keyboard.press("Escape");

  await nav("Settings");
  await p.getByRole("tab", { name: "Data" }).click();
  await p.locator(".part summary", { hasText: "Add with AI" }).click();
  await p.getByText("Let AI fill in your dives").click();
  if (await p.getByText("or put it in yourself").count()) await p.getByText("or put it in yourself").click(); await p.getByLabel("The answer of the AI").fill('Done:\n```json\n{"dives":[{"date":"2025-08-14","place":"House reef","group":"Bali","depth":"14 m","animals":["Manta ray"]},{"place":"x"}]}\n```');
  await p.getByText("See what is in it").click();
  ok("an answer of an AI is shown first", await p.getByText("Dive 2 has no date").isVisible());
  await p.getByRole("button", { name: "Add this dive" }).click();
  await p.getByText("1 dive added").waitFor();

  const backup = await saved(async () => { await p.locator(".part summary", { hasText: "Backup" }).click(); await p.getByText("Download backup").click(); });
  ok("the photos are in the backup", JSON.parse(fs.readFileSync(backup, "utf8")).photos.length === 2);
  await p.getByRole("tab", { name: "General" }).click();
  for (let tap = 0; tap < 3; tap++) await p.locator(".puffer").click();
  await p.waitForTimeout(3000);
  for (let tap = 0; tap < 3; tap++) await p.locator(".puffer").click();
  await p.getByText("Secret badge: Pop!").waitFor();

  await nav("Library");
  await p.locator(".long-reef button", { hasText: "Octopus" }).click();
  ok("an animal does its trick", (await p.locator('.long-reef [data-trick="ink"]').count()) === 1);
  await p.locator(".animal-card").waitFor();
  await p.keyboard.press("Escape");
  await p.getByRole("radio", { name: "Night" }).click();
  for (let step = 0; step < 24; step++) await p.mouse.move(40 + step * 13, 500 + (step % 5) * 14);
  ok("the water lights up at night", (await p.locator(".night-lights i").count()) > 5);
  // Larger letters: the words stay on the watch and every tab stays on the screen.
  await nav("Stats");
  await p.getByRole("tab", { name: "Overall", exact: true }).click();
  await p.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  const over = await p.evaluate(() => {
    const watch = document.querySelector(".watch").getBoundingClientRect(), words = [...document.querySelectorAll(".watch-text :is(small,strong,b)")];
    return words.some((word) => word.getBoundingClientRect().width > watch.width * 0.66) || [...document.querySelectorAll("[role=tab],.bottom-nav button")].some((one) => one.getBoundingClientRect().right > innerWidth || one.scrollWidth > one.clientWidth + 1);
  });
  await p.evaluate(() => { document.documentElement.style.fontSize = ""; });
  ok("large letters fit too", !over);
  // Moving things take graphics memory. What is out of sight has to rest, and what is done moving has to let go.
  await nav("Library");
  await p.getByRole("tab", { name: "Wildlife", exact: true }).click();
  await p.waitForTimeout(900);
  const busy = await p.evaluate(() => document.getAnimations().filter((one) => { const at = one.effect.target?.getBoundingClientRect(); return at && one.playState !== "idle" && (at.top > innerHeight + 400 || at.bottom < -400); }).length);
  await nav("Logs");
  await p.waitForTimeout(1000);
  const kept = await p.evaluate(() => [...document.querySelectorAll(".stairs i")].filter((bar) => bar.getAnimations().length).length);
  ok("nothing moves out of sight, and the bars are part of the page", busy === 0 && kept === 0);
  await nav("Stats");
  await p.getByRole("tab", { name: "Badges" }).click();
  await p.getByRole("radio", { name: /^Secrets/ }).click();
  ok("the secrets you found have a name", (await p.getByText("Pop!", { exact: true }).isVisible()) && (await p.getByText("Living light", { exact: true }).isVisible()) && (await p.getByText("???").count()) > 4);

  // New animals and courses from an AI: you look first, and what you tick is added.
  const answers = {"animals": {"animals": [{"name": "Orange-lined triggerfish", "latin": "Balistapus undulatus", "sort": "Fish", "group": "Triggerfish", "zone": "reef", "where": "Indian and Pacific Ocean, Red Sea", "size": "up to 30 cm", "depth": "1 to 50 m", "state": "LC", "fact": "It guards its nest, and chases divers who swim over it.", "eats": "Sea urchins, coral and crabs", "spot": "Look over rubble and sand next to the reef.", "when": "By day", "like": "Yellowmargin triggerfish: no dark line over the mouth", "phylum": "Chordata", "class": "Actinopterygii", "order": "Tetraodontiformes", "family": "Balistidae", "svg": "<svg viewBox=\"0 0 240 240\"><defs><linearGradient id=\"b\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6d7f4a\"/><stop offset=\".55\" stop-color=\"#b79a55\"/><stop offset=\"1\" stop-color=\"#e2c98d\"/></linearGradient></defs><path d=\"M52 122Q20 92 14 84 26 122 14 160 28 150 52 126Z\" fill=\"#8a7a3f\"/><path d=\"M92 74Q120 40 158 52L150 82Z\" fill=\"#6b6b3a\"/><path d=\"M96 168Q124 206 160 190L150 160Z\" fill=\"#a98b45\"/><path d=\"M46 122Q80 66 146 72 204 82 226 128 200 168 146 172 84 178 46 122Z\" fill=\"url(#b)\"/><path d=\"M178 92Q196 104 204 120\" fill=\"none\" stroke=\"#3b3a22\" stroke-width=\"5\" stroke-linecap=\"round\"/><path d=\"M206 132Q216 134 224 130\" fill=\"none\" stroke=\"#4a3a22\" stroke-width=\"4\" stroke-linecap=\"round\"/><path d=\"M146 128Q124 116 112 128 124 142 146 134Z\" fill=\"#8f7a3e\"/><circle cx=\"182\" cy=\"104\" r=\"8\" fill=\"#f4ead0\"/><circle cx=\"184\" cy=\"104\" r=\"4.500\" fill=\"#1b1b16\"/></svg>"}, {"name": "Clownfish", "latin": "x"}, {"name": "Banded sea krait", "latin": "Laticauda colubrina", "sort": "Reptile", "zone": "reef", "size": "up to 1.5 m", "depth": "0 to 30 m", "svg": "<svg viewBox='0 0 9 9'><script>alert(1)</script><path d='M0 0'/></svg>"}]}, "courses": {"courses": [{"name": "Tec 40", "agency": "padi", "kind": "course", "about": "The first step into technical diving", "to": 40}, {"name": "Reef survey", "agency": "PADI", "kind": "module", "about": "Counting fish for science"}, {"name": "Wreck", "agency": "padi", "kind": "module"}]}};
  await nav("Settings");
  await p.getByRole("tab", { name: "Data" }).click();
  const askAi = async (name, answer) => { if (!await p.getByText(name, { exact: true }).isVisible()) await p.locator(".part summary", { hasText: "Add with AI" }).click(); await p.getByText(name, { exact: true }).click(); if (await p.getByText("or put it in yourself").count()) await p.getByText("or put it in yourself").click(); await p.getByLabel("The answer of the AI").fill(`Sure!\n\`\`\`json\n${JSON.stringify(answer)}\n\`\`\``); await p.getByText("See what is in it").click(); };
  await askAi("New animals", answers.animals);
  ok("you see new animals before they are added", (await p.locator(".ai-more .found li").count()) === 2 && (await p.locator(".ai-more .found img").count()) === 1 && (await p.locator(".ai-more").innerText()).includes("Already in the app: Clownfish"));
  await p.getByLabel("Add Banded sea krait").uncheck();
  await p.locator(".ai-more .primary").click();
  await askAi("New courses and modules", answers.courses);
  ok("and new courses and modules", (await p.locator(".ai-more .found li").count()) === 2);
  await p.locator(".ai-more .primary").click();
  await nav("Library");
  await p.getByRole("tab", { name: "Wildlife", exact: true }).click();
  await p.getByRole("tab", { name: /^Not yet/ }).click();
  await p.getByPlaceholder("Find an animal").fill("orange-lined");
  await p.locator(".long-reef section button").first().click();
  const made = p.locator(".animal-card");
  ok("a new animal has its card, marked as made with AI", (await made.innerText()).includes("Made with AI") && (await made.innerText()).includes("Balistapus undulatus") && (await made.locator(".figure-plate img").getAttribute("src")).startsWith("data:image/svg"));
  await p.keyboard.press("Escape");
  // Not sure which animal? You choose from what the AI thinks, and it is on your dive.
  const paste = async (value) => { if (await p.getByText("or put it in yourself").count()) await p.getByText("or put it in yourself").click(); await p.getByLabel("The answer of the AI").fill(JSON.stringify(value)); await p.getByText("See what is in it").click(); };
  await nav("Logs");
  await p.getByLabel("Add", { exact: true }).click();
  await p.locator(".plus-menu").getByText("Log a dive").click();
  await p.getByText("Not sure which one it was?").click();
  await paste({ matches: [{ name: "Giant moray", latin: "Gymnothorax javanicus", why: "Long, in a hole", check: "Black spots" }, { name: "Garden eel" }] });
  ok("a few to choose from, with their picture", (await p.locator(".guesses li").count()) === 2 && (await p.locator(".guesses img").count()) === 2);
  await p.locator(".guesses button").first().click();
  ok("and the one you tap is on your dive", await p.getByLabel("Remove Moray eel").isVisible());
  await p.locator(".form-bar .close").click();
  await p.getByText("Leave", { exact: true }).click();

  // Copy and paste are one tap each.
  await c.grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(address).origin });
  await nav("Library");
  await p.getByRole("tab", { name: "Wildlife", exact: true }).click();
  await p.getByRole("tab", { name: /^Met/ }).click();
  await p.getByPlaceholder("Find an animal").fill("");
  await p.getByLabel("Who else? Add an animal you saw").click();
  await p.getByText("Not sure which one it was?").click();
  await p.getByLabel("What did it look like?").fill("yellow with spots");
  await p.getByText("Copy the text").click();
  await p.getByText("Copied").waitFor();
  ok("the instructions hold what you described", (await p.evaluate(() => navigator.clipboard.readText())).includes("yellow with spots"));
  await p.getByText("Paste its answer").click();
  ok("pasting too early says so", await p.getByText("That is still the text for the AI").waitFor().then(() => true));
  await p.evaluate(() => navigator.clipboard.writeText('{"matches":[{"name":"Pufferfish"}]}'));
  await p.getByText("Paste its answer").click();
  ok("one tap reads the answer", await p.locator(".guesses").getByText("Pufferfish").waitFor().then(() => true));
  await p.keyboard.press("Escape");
  await p.keyboard.press("Escape");
  await nav("Logs");

  // Trips on one line each.
  await p.getByRole("tab", { name: "Trips", exact: true }).click();
  const high = () => p.locator(".dive-list").first().evaluate((list) => list.offsetHeight);
  const large = await high();
  await p.getByLabel("Compact", { exact: true }).click();
  ok("compact takes much less room", (await high()) < large * 0.75 && (await p.locator(".log-line").evaluateAll((all) => all.every((one) => one.offsetHeight <= 54))));
  await nav("Stats");
  await nav("Logs");
  ok("and stays that way while the app is open", (await p.locator(".log-line").count()) > 0);
  await p.getByLabel("Large cards", { exact: true }).click();
  await nav("Settings");
  await p.getByRole("tab", { name: "General", exact: true }).click();
  await p.locator(".settings .search input").fill("wildlife starts");
  await p.locator(".settings").getByRole("button", { name: /Wildlife starts/ }).click();
  ok("a choice inside a part is found, and both open", await p.getByRole("radio", { name: "By the clock" }).last().isVisible());
  await p.getByRole("tab", { name: "Logs", exact: true }).click();
  await p.locator(".part summary", { hasText: "Trips" }).click();
  await p.getByRole("radio", { name: "Compact" }).click();
  await p.waitForTimeout(300);
  await p.reload();
  await nav("Logs");
  ok("Settings decides how trips start", (await p.locator(".log-line").count()) > 0);
  await p.getByLabel(/^Filter and sort/).click();
  await p.getByRole("radio", { name: "Oldest" }).click();
  await p.locator(".wild-filter .primary").click();
  const years = (await p.locator(".year").allInnerTexts()).map((one) => parseInt(one, 10));
  ok("oldest first turns the trips round", years.every((year, index) => !index || years[index - 1] < year));
  await p.getByLabel("Add", { exact: true }).click();
  ok("the plus asks what you want to add", (await p.locator(".plus-menu").getByText("Plan a trip").isVisible()) && (await p.locator(".plus-menu").getByText("Log a dive").isVisible()));
  await p.locator(".plus-menu").getByText("Plan a trip").click();
  ok("and plans a trip", await p.locator(".before h1").getByText("Plan a trip").isVisible());
  await p.keyboard.press("Escape");

  // Another browser, with the backup.
  const fresh = await (await browser.newContext({ viewport: { width: 384, height: 832 } })).newPage();
  await fresh.addInitScript(() => { if (localStorage.getItem("dd-story") === null) localStorage.setItem("dd-story", "false"); });
  await fresh.goto(address);
  await fresh.locator(".bottom-nav").getByText("Settings").click();
  await fresh.getByRole("tab", { name: "Data" }).click();
  await fresh.locator("input[type=file]").setInputFiles(backup);
  await fresh.getByText("2 dives added").waitFor();
  await fresh.locator(".bottom-nav").getByText("Logs").click();
  await fresh.getByText("Photo reef").first().click();
  await fresh.locator(".log-page .photos img").nth(1).waitFor();
  ok("a backup brings the photos back", true);
  await fresh.goto(`${address}?visitor&season=halloween`);
  await fresh.locator(".visitor").dispatchEvent("click");
  ok("the rare visitor is a secret", await fresh.getByText("Secret badge: Big shadow!").isVisible());

  // On a wide screen the menu stands on the left and nothing lies under it or falls off.
  for (const [width, height] of [[1024, 768], [832, 384]]) {
    await fresh.setViewportSize({ width, height });
    await fresh.goto(address);
    const wrong = [];
    for (const name of ["Logs", "Library", "Stats", "Settings"]) {
      await fresh.locator(".bottom-nav").getByText(name).click();
      await fresh.waitForTimeout(250);
      if (!await fresh.evaluate(() => {
        const menu = document.querySelector(".bottom-nav").getBoundingClientRect();
        return menu.width < 120 && menu.height === innerHeight && document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll(".page :is(h1,[role=tab])")].every((one) => { const at = one.getBoundingClientRect(); return at.left >= menu.right && at.right <= innerWidth; });
      })) wrong.push(name);
    }
    ok(`a wide screen of ${width} by ${height} has the menu on the left`, wrong.length === 0);
  }
};
