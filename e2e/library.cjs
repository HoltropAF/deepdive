// The Library: schools, buddies, places and gear, with search, filters and your own notes. Used by app.cjs.
module.exports = async function library(browser, address, ok, errors) {
  const c = await browser.newContext({ viewport: { width: 384, height: 780 } });
  await c.addInitScript(() => localStorage.getItem("dd-dives") || localStorage.setItem("dd-dives", JSON.stringify([
    { id: "one", date: "2026-08-01", place: "Coral corner", area: "Curaçao", school: "Blue Bay Divers", buddy: "Sam and Noor", suit: "3 mm", animals: ["Octopus"], minutes: 50 },
    { id: "two", date: "2026-08-02", place: "House reef", area: "Curaçao", school: "blue bay divers", buddy: "Sam", suit: "3 mm", minutes: 40 },
    { id: "three", date: "2025-05-02", place: "White wall", area: "Thailand", school: "Reef Riders", buddy: "A group", tank: "Steel, 12 l" },
  ])));
  const p = await c.newPage();
  p.setDefaultTimeout(5000);
  p.on("pageerror", (error) => errors.push(`library: ${error.message}`));
  p.on("console", (message) => message.type() === "error" && errors.push(`library: ${message.text()}`));
  const tab = (name) => p.getByRole("tab", { name, exact: true }).click();
  const names = () => p.locator(".harbour .name b, .crew b, .tiles b").allInnerTexts();

  await p.goto(address);
  await p.locator(".bottom-nav").getByText("Library").click();
  await tab("Schools");
  ok("every school is there once, the most dives first", (await names()).join(", ") === "Blue Bay Divers, Reef Riders");
  await p.getByLabel("Find a dive school").fill("reef");
  ok("search finds a school", (await names()).join() === "Reef Riders");
  await p.getByLabel("Find a dive school").fill("");
  await p.getByRole("button", { name: "Filter and sort" }).click();
  await p.locator(".wild-filter").getByRole("button", { name: /Curaçao/ }).click();
  await p.locator(".wild-filter").getByText("Show 1 school").click();
  ok("a filter leaves the schools of one country", (await names()).join() === "Blue Bay Divers");
  ok("a school has its country, and who you met there", (await p.locator(".harbour .sign").first().isVisible()) && (await p.locator(".harbour .friends img").count()) > 0);
  await p.locator(".harbour").first().click();
  const building = () => p.locator(".shop-art svg").innerHTML();
  const first = await building();
  await p.getByLabel("Another building").click();
  ok("a tap gives it another building", (await building()) !== first);
  await p.getByLabel("Website").fill("bluebay.example");
  await p.getByLabel("Website").press("Enter");
  ok("a website becomes a link", (await p.getByLabel("Open website").getAttribute("href")) === "https://bluebay.example/");
  await p.getByLabel("What I want to remember").fill("Ask for Lena");
  await p.getByRole("switch", { name: "Dive with them again" }).click();
  await p.getByText("Change the name").click();
  await p.locator(".pop-card").getByLabel("Name").fill("Blue Bay");
  await p.locator(".pop-card").getByText("Save").click();
  ok("a new name counts for all its dives", (await p.locator(".library-card h1").innerText()) === "Blue Bay" && (await p.evaluate(() => JSON.parse(localStorage.getItem("dd-dives")).filter((dive) => dive.school === "Blue Bay").length)) === 2);
  ok("and keeps your notes", (await p.getByLabel("What I want to remember").inputValue()) === "Ask for Lena");
  await p.keyboard.press("Escape");
  await p.locator(".toast").waitFor({ state: "detached", timeout: 9000 });

  await tab("Buddies");
  ok("two buddies on one dive are two people", (await names()).join(", ") === "Sam, Noor, A group");
  ok("a group is somebody you met along the way", await p.getByText("Met along the way").isVisible());
  await p.locator(".crew").getByText("Noor").click();
  const face = () => p.locator(".face svg").innerHTML();
  const own = await face();
  await p.getByLabel("Another look").click();
  ok("a tap gives a buddy another face", (await face()) !== own);
  await p.getByText("Your own photo").click();
  await p.getByLabel("Your photo", { exact: true }).setInputFiles("public/icon-512.png");
  await p.locator(".own-photo img").waitFor();
  await p.keyboard.press("Escape");
  await p.locator(".crew .own").waitFor();
  await p.waitForTimeout(300);
  await p.reload();
  await p.locator(".bottom-nav").getByText("Library").click();
  await tab("Buddies");
  await p.locator(".crew .own").waitFor();
  ok("your own photo with a buddy is still there the next time", (await p.locator(".crew .own").count()) === 1);
  await p.locator(".bottom-nav").getByText("Settings").click();
  await p.getByRole("tab", { name: "Data" }).click();
  const [file] = await Promise.all([p.waitForEvent("download"), p.getByText("Download backup").click()]);
  const backup = JSON.parse(require("fs").readFileSync(await file.path(), "utf8"));
  ok("and it is in the backup", backup.photos.length === 1 && backup.profile.cards.some((card) => card.photo === backup.photos[0].name));
  await p.locator(".bottom-nav").getByText("Library").click();
  await tab("Buddies");
  await p.locator(".crew").getByText("Noor").click();
  await p.getByText("Another photo").click();
  await p.getByText("Take it away").click();
  ok("and it can go again", await p.getByLabel("Another look").isVisible());
  await p.getByRole("switch", { name: "Only met along the way" }).click();
  await p.keyboard.press("Escape");
  ok("someone you met once can go there too", (await p.locator(".tiles.small b").allInnerTexts()).includes("Noor"));
  await p.getByLabel("Add a buddy").click();
  await p.locator(".pop-card").getByLabel("Name").fill("Robin");
  await p.locator(".pop-card").getByText("Add", { exact: true }).click();
  ok("a buddy can be there before the first dive", await p.getByText("No dives yet").isVisible());
  await p.locator(".library-card").getByText("Delete").click();
  ok("and go again", !(await names()).includes("Robin"));

  await tab("Gear");
  await p.locator(".row").filter({ hasText: "3 mm" }).last().click();
  ok("gear has a page of its own", await p.locator(".library-card").getByText("2 dives").isVisible());
  await p.keyboard.press("Escape");

  await p.locator(".home-button").click();
  await p.getByText("Log a dive").click();
  await p.locator("[data-line=buddy] > button").click();
  await p.locator(".menu").getByText("Sam", { exact: true }).click();
  await p.locator(".menu").getByText("Someone I don’t know").click();
  ok("a dive can have a buddy and a stranger", (await p.locator("[data-line=buddy] > button").getAttribute("aria-label")) === "Buddy: Sam, Someone I don’t know");
  await c.close();
};
