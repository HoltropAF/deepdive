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
  await p.locator(".part summary", { hasText: "Add dives" }).click();
  await p.getByText("Let AI fill in your dives").click();
  await p.getByLabel("The answer of the AI").fill('Done:\n```json\n{"dives":[{"date":"2025-08-14","place":"House reef","group":"Bali","depth":"14 m","animals":["Manta ray"]},{"place":"x"}]}\n```');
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
