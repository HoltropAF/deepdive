// Uses the built app the way a person would, with the headers of vercel.json. Run `DD_OWNER_BUILD=1 pnpm build` first.
const http = require("node:http"),
  fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const { chromium } = require("playwright");

const rules = JSON.parse(fs.readFileSync("vercel.json", "utf8")).headers;
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
};
const server = http.createServer((request, response) => {
  const name = request.url === "/" ? "/index.html" : request.url.split("?")[0];
  const file = path.join("dist", path.normalize(name));
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return response.writeHead(404).end();
  for (const { source, headers } of rules) if (new RegExp(`^${source}$`).test(request.url)) for (const { key, value } of headers) response.setHeader(key, value);
  response.setHeader("Content-Type", types[path.extname(file)] || "application/octet-stream");
  // /next/… is the same app with a newer version online, for updates.cjs.
  if (newer.has(request.headers.host) && name === "/sw.js") return response.end(fs.readFileSync(file, "utf8").replace(/deepdive-\$\{"[^"]+"\}/, 'deepdive-${"9.9.9-1"}'));
  if (newer.has(request.headers.host) && name === "/index.html") return response.end(fs.readFileSync(file, "utf8").replace("<body", '<body data-version="9.9.9"'));
  response.end(fs.readFileSync(file));
});

const newer = new Set();
let wrong = 0;
const ok = (name, value) => {
  if (!value) wrong++;
  console.log(value ? "ok   " : "WRONG", name);
};

async function run(address) {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 360, height: 780 }, hasTouch: true, acceptDownloads: true });
  // The rare visitor swims where it likes: not through a check.
  await c.addInitScript(() => { const chance = Math.random; Math.random = () => 0.1 + chance() * 0.9; });
  // These checks read the short version of a dive. The long one has its own: story.cjs.
  await c.addInitScript(() => { if (localStorage.getItem("dd-story") === null) localStorage.setItem("dd-story", "false"); });
  const p = await c.newPage();
  p.setDefaultTimeout(5000);
  await p.addInitScript(() => { const { persist } = StorageManager.prototype; StorageManager.prototype.persist = function () { window.asked = true; return persist.call(this); }; });
  const errors = [];
  p.on("pageerror", (error) => errors.push(error.message));
  p.on("console", (message) => {
    if (message.type() === "error" && !/ERR_INTERNET_DISCONNECTED/.test(message.text())) errors.push(message.text());
  });
  // These have their own pages, so they run next to the rest.
  const others = Promise.all(["./sync.cjs", "./extras.cjs", "./story.cjs", "./names.cjs", "./library.cjs", "./training.cjs", "./before.cjs", "./updates.cjs", "./places.cjs"].map((name) => require(name)(b, address, ok, errors, newer)));
  others.catch(() => undefined);
  const nav = (name) => p.locator(".bottom-nav").getByText(name).click();
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "deepdive-")), "backup.json");

  await p.goto(address);
  await p.getByText("Log a dive").click();
  await p.getByLabel("Dive site").fill("Test reef");
  await p.getByLabel("Deepest, m", { exact: true }).fill("abc");
  await p.getByText("Log this dive").click();
  ok("wrong number is told", await p.getByRole("alert").isVisible());
  await p.getByLabel("Deepest, m", { exact: true }).fill("12,5");
  await p.getByLabel("Search, or type any animal").fill("Ghost pipefish");
  await p.getByText("Log this dive").click();
  ok("the device is asked to keep the dives", await p.evaluate(() => window.asked === true));
  const turn = async (page, name) => {
    await page.locator(".log-book .cover").waitFor({ state: "hidden" });
    await page.locator(".book-tabs").getByRole("tab", { name }).click();
    await page.locator(".turning").waitFor({ state: "detached" });
  };
  const page = ".log-page[role=tabpanel]";
  await turn(p, "Found");
  ok("the picture of the dive fills its place", await p.locator(".page-scene").evaluate((scene) => Math.abs(scene.clientHeight - scene.querySelector("svg").getBoundingClientRect().height) < 4));
  ok("opens after logging", (await p.locator(`${page}>p>span`).first().innerText()) == "Test reef");
  ok("comma depth", (await p.locator(".page-scene>b").innerText()) == "12.5 m");
  ok("typed animal kept", await p.locator(page).getByText("Ghost pipefish").isVisible());
  await p.goBack();
  await p.waitForTimeout(200);
  ok("Back closes sheet", (await p.locator(".sheet").count()) == 0);
  await p.reload();
  ok("still there after reload", await p.getByText("Test reef").isVisible());
  await p.getByText("Log a dive").click();
  await p.getByText("Log this dive").click();
  ok("empty dive allowed", (await p.locator(`${page}>p>span`).first().innerText()) == "Somewhere under water");
  await p.locator(".table-head").getByText("Edit").click();
  await p.getByText("Delete this dive").click();
  await p.waitForTimeout(200);
  await nav("Logs");
  ok("deleted", (await p.locator(".dive-card").count()) == 1);
  await p.getByText("Undo").click();
  ok("undo", (await p.locator(".dive-card").count()) == 2);
  ok("+ button", await p.locator(".add").isVisible());
  const bb = await p.locator(".add").boundingBox();
  ok("+ on screen " + Math.round(bb.y), bb.y < 720);
  // groups
  await p.getByText("Group dives together").click();
  await p.getByText("Make this group").click();
  ok("group needs a name", await p.getByRole("alert").isVisible());
  await p.getByLabel("Name").fill("My course");
  await p.getByText("Course", { exact: true }).click();
  // The same short list as for a dive: a line opens when you tap it.
  const line = (id) => p.locator(".form").last().locator(`[data-line=${id}] > button`).click();
  await line("school");
  await p.getByRole("textbox", { name: "School" }).fill("Blue School");
  await p.getByRole("textbox", { name: "School" }).press("Enter");
  await line("suit");
  await p.locator(".menu").getByText("5 mm").click();
  await line("weight");
  await p.getByRole("textbox", { name: "Weights" }).fill("6 kg");
  await p.getByText("Make this group").click();
  ok("group opens", (await p.locator(".sheet h1").innerText()) == "My course");
  await p.getByText("Add dives you already logged").click();
  await p.locator(".pop-card .row").filter({ hasText: "Test reef" }).getByRole("switch").click();
  await p.getByText("Add 1 dive").click();
  ok("logged dive joins", (await p.locator(".sheet .in-group").count()) == 1);
  await p.getByText("Add a dive to this group").click();
  ok("course asks skills", await p.getByText("What did you learn?").isVisible());
  ok("gear is there", (await p.locator("[data-line=suit]").innerText()).includes("5 mm") && (await p.locator("[data-line=weight]").innerText()).includes("6 kg"));
  await p.getByLabel("Deepest, m", { exact: true }).fill("13");
  // Right after typing, the page stays where it is: the line you tap is the line you get.
  await p.locator("[data-line=suit] > button").click();
  await p.locator(".menu").getByText("7 mm").click();
  ok("choosing closes the menu", (await p.locator(".menu").count()) === 0 && (await p.getByRole("button", { name: "Suit: 7 mm" }).isVisible()));
  await p.locator("[data-line=area] > button").click();
  await p.getByLabel("Country or area", { exact: true }).fill("Bali");
  await p.getByLabel("Country or area", { exact: true }).press("Enter");
  ok("Enter closes a menu, and does not log the dive", await p.getByRole("button", { name: "Country or area: Bali" }).isVisible());
  await p.getByRole("button", { name: "Country or area: Bali" }).click();
  await p.getByLabel("Country or area", { exact: true }).fill("");
  await p.getByLabel("Country or area", { exact: true }).press("Enter");
  const choose = async (line, answer) => { await p.locator(`[data-line=${line}] > button`).click(); await p.locator(".menu").getByText(answer, { exact: true }).click(); };
  await choose("night", "night");
  await choose("weather", "rain");
  ok("it rains when you say so", (await p.locator(".surface .rain").evaluate((rain) => { rain.style.transition = "none"; return Number(getComputedStyle(rain).opacity); })) > 0.5);
  await choose("weather", "rain");
  ok("a second tap empties it", await p.getByRole("button", { name: "Weather: not filled in" }).isVisible());
  await p.getByRole("switch", { name: "I made a safety stop" }).click();
  await p.locator(".faces").getByText("great").click();
  await p.getByText("Log this dive").click();
  ok("own suit, group weights", (await p.locator(page).getByText("7 mm", { exact: true }).isVisible()) && (await p.locator(page).getByText("6 kg", { exact: true }).isVisible()));
  ok(
    "dark, stop, badge",
    (await p.locator(".sheet.night").isVisible()) && (await p.locator(page).getByText("Safety stop").isVisible()) && (await p.getByText("My course, 2 of 2").isVisible()),
  );
  await p.getByText("My course, 2 of 2").click();
  await p.getByLabel("Edit group", { exact: true }).click();
  await line("buddy");
  await p.getByRole("textbox", { name: "Buddy" }).fill("Kim");
  await p.locator(".form").last().getByText("Save", { exact: true }).click();
  await p.locator(".sheet .in-group").first().click();
  ok("group change reaches its dives", await p.locator(page).getByText("Kim").isVisible());
  await p.locator(".sheet").last().getByText("Edit", { exact: true }).click();
  await p.locator("[data-line=group] > button").click();
  await p.getByText("New group").click();
  await p.getByLabel("Name").fill("Other");
  await p.getByText("Make this group").click();
  ok(
    "new group chosen in the form",
    await p
      .locator("[data-line=group]")
      .getByText("Other")
      .waitFor({ timeout: 1500 })
      .then(
        () => true,
        () => false,
      ),
  );
  ok("form text still there", (await p.getByLabel("Dive site").inputValue()) == "Test reef");
  await p.locator(".form-bar").getByText("Save").click();
  ok("moved", await p.getByText("Other, 1 of 1").isVisible());
  await p.getByText("Other, 1 of 1").click();
  await p.getByText("Delete", { exact: true }).click();
  await p.locator(".pop-card").getByText("Delete", { exact: true }).click();
  await p.waitForTimeout(200);
  await p.locator(".dive-card").filter({ hasText: "Test reef" }).click();
  ok("dive keeps what the group gave", await p.locator(page).getByText("Kim").isVisible());
  await p.keyboard.press("Escape");
  await p.getByLabel("Add", { exact: true }).click();
  await p.locator(".plus-menu").getByText("Log a dive").click();
  await p.getByLabel("Dive site").fill("x");
  await p.keyboard.press("Escape");
  ok("asks before leaving", await p.getByText("Leave without saving?").isVisible());
  await p.getByText("Leave", { exact: true }).click();
  await p.waitForTimeout(200);
  await nav("Settings");
  await p.getByRole("tab", { name: "Profile" }).click();
  await p.getByLabel("Dives before this app").fill("20");
  await p.getByRole("tab", { name: "Data" }).click();
  const [d] = await Promise.all([p.waitForEvent("download"), p.locator(".part summary", { hasText: "Backup" }).click().then(() => p.getByText("Download backup").click())]);
  await d.saveAs(file);
  const j = JSON.parse(fs.readFileSync(file));
  ok("backup 3 dives, group, before 20", j.dives.length == 3 && j.groups.length == 1 && j.profile.before == 20);
  await p.locator(".part summary", { hasText: "This device" }).click();
  await p.locator(".fold-body").getByRole("button", { name: "Delete", exact: true }).click();
  await p.locator(".pop-card").getByText("Delete", { exact: true }).click();
  await p.waitForTimeout(600);
  ok("all gone", await p.getByText("No dives yet").isVisible());
  await nav("Settings");
  await p.getByRole("tab", { name: "Data" }).click();
  await p.locator("input[type=file]").setInputFiles(file);
  await p.waitForTimeout(300);
  await nav("Logs");
  ok("restored and numbered on", (await p.getByText("Dive 21").isVisible()) && (await p.locator(".dive-card").count()) == 2 && (await p.locator(".group-card").count()) == 1);
  ok("no sideways scroll", await p.evaluate(() => document.documentElement.scrollWidth <= 360));
  await p.locator(".home-button").dispatchEvent("pointerdown");
  await p.waitForTimeout(1900);
  ok("compass opens a dive", await p.locator(".sheet").isVisible());
  await p.keyboard.press("Escape");
  await nav("Settings");
  await p.getByRole("tab", { name: "General" }).click();
  await p.getByLabel("Search settings").fill("backup");
  await p.locator(".results .row").first().click();
  ok("search goes to Data", (await p.getByRole("tab", { name: "Data" }).getAttribute("aria-selected")) == "true");
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForTimeout(500);
  // Every way to go in is kept, and shows in the table of a set.
  await nav("Logs");
  await p.locator(".poster").first().click();
  const kept = [];
  const ways = ["shore", "boat", "jetty", "liveaboard", "lake", "pool", "other"];
  for (const way of ways) {
    await p.getByLabel("Edit group").click();
    await line("entry");
    const choice = p.locator(".form [data-line=entry] .option", { hasText: way }).last();
    if ((await choice.getAttribute("aria-pressed")) !== "true") await choice.click();
    await p.getByRole("button", { name: /^save/i }).last().click();
    await p.waitForTimeout(450);
    kept.push(await p.locator(".card-rows > div", { hasText: "Went in from" }).locator("em").innerText());
  }
  ok("seven ways to go in, all kept", kept.join() === ways.join());
  await p.keyboard.press("Escape");
  await p.waitForTimeout(400);
  await nav("Stats");
  const watch = () => p.locator(".watch-text small").innerText();
  const first = await watch();
  await p.locator(".watch").click();
  const second = await watch();
  ok("a tap turns the watch at once", second !== first);
  await p.waitForTimeout(3000);
  ok("the watch gives you time to read", (await watch()) === second);
  await p.waitForTimeout(1600);
  ok("the watch turns by itself", (await watch()) !== second);
  const filled = [];
  for (const name of ["Overall", "Under water", "Animals", "Badges"]) {
    await p.getByRole("tab", { name }).click();
    filled.push(await p.locator(".watch, .buoys, .numbers-sea, .foam").count());
  }
  ok("every tab of Stats has something in it", filled.every((many) => many > 0));
  await p.getByRole("tab", { name: "Under water" }).click();
  const deepest = await p.locator(".this-dive b").innerText();
  await p.locator(".hanging button[aria-pressed=false]").first().click();
  ok("the diver swims to the dive you tap", (await p.locator(".this-dive b").innerText()) !== deepest);
  await p.getByRole("tab", { name: "Overall" }).click();
  await p.locator(".lands .land[aria-expanded]").first().click();
  ok("a quiet line opens", (await p.locator(".land-in").count()) === 1);
  await nav("Library");
  await p.getByRole("tab", { name: "Places" }).click();
  await p.locator(".land").first().click();
  ok("a country shows its dives", (await p.locator(".land-in > button").count()) > 0);
  const fresh = await (await p.context().browser().newContext({ viewport: { width: 384, height: 832 } })).newPage();
  await fresh.addInitScript(() => { if (localStorage.getItem("dd-story") === null) localStorage.setItem("dd-story", "false"); });
  await fresh.goto(p.url());
  await fresh.getByText(/example/i).first().click();
  await fresh.locator("nav").getByText("Library").click();
  await fresh.getByRole("tab", { name: "Places" }).click();
  const land = fresh.locator(".land").first(), many = parseInt(await land.locator("em").innerText(), 10);
  await land.click();
  ok("and all its dives are there", many > 0 && (await fresh.locator(".land-in > button").count()) === many);
  await fresh.locator(".world .borders").waitFor({ state: "attached" });
  ok("the fine map comes in", true);
  ok("and closes again", (await fresh.locator(".pop-card").count()) === 0);
  await fresh.locator("nav").getByText("Logs").click();
  await fresh.getByRole("tab", { name: "All dives" }).click();
  const column = async (index) => (await fresh.locator(".dive-row").evaluateAll((rows, index) => rows.map((row) => parseFloat(row.querySelectorAll("em")[index].textContent)), index)).filter((one) => !Number.isNaN(one));
  const ordered = (list, up) => list.length > 1 && list.every((one, index) => !index || (up ? one >= list[index - 1] : one <= list[index - 1]));
  await fresh.locator(".heads button", { hasText: "Depth" }).click();
  ok("deepest first", ordered(await column(0), false));
  await fresh.locator(".heads button", { hasText: "Depth" }).click();
  ok("shallowest first", ordered(await column(0), true));
  await fresh.locator(".heads button", { hasText: "Time" }).click();
  ok("longest first", ordered(await column(1), false));
  await fresh.locator(".dive-row").first().click();
  ok("a line opens its dive", await fresh.locator(".sheet").isVisible());
  await fresh.keyboard.press("Escape");
  await fresh.waitForTimeout(400);
  await fresh.getByRole("tab", { name: "All dives" }).click();
  const every = await fresh.locator(".dive-row").count();
  const tune = fresh.getByLabel(/^Filter and sort/);
  await tune.click();
  await fresh.locator(".wild-filter .chip:enabled").first().click();
  const said = parseInt((await fresh.locator(".wild-filter .primary").innerText()).match(/\d+/)[0], 10);
  await fresh.locator(".wild-filter .primary").click();
  const some = await fresh.locator(".dive-row").count();
  ok("a filter shows fewer dives", some > 0 && some < every && some === said && (await tune.getAttribute("aria-label")) === "Filter and sort, 1 on");
  await fresh.locator(".chosen .chip").click();
  ok("and all of them again", (await fresh.locator(".dive-row").count()) === every);
  ok("no calendar until you ask for it", (await fresh.getByRole("tab", { name: "Calendar" }).count()) === 0);
  await fresh.locator("nav").getByText("Settings").click();
  await fresh.getByRole("tab", { name: "Logs" }).click();
  await fresh.locator(".part summary", { hasText: "Extra views" }).click();
  await fresh.getByRole("switch", { name: "Calendar", exact: true }).click();
  await fresh.locator("nav").getByText("Logs").click();
  await fresh.getByRole("tab", { name: "Calendar" }).click();
  const marked = async () => (await fresh.locator(".months .dived").count()) > 0 && (await fresh.locator(".card-rows .in-group").count()) > 0;
  ok("the calendar shows the last year", await marked());
  const lastYear = await fresh.locator(".year-pick h2").innerText();
  await fresh.getByRole("button", { name: "The year before" }).click();
  ok("and the year before", (await marked()) && (await fresh.locator(".year-pick h2").innerText()) !== lastYear);
  await fresh.locator(".card-rows .in-group").first().click();
  ok("a dive opens from the calendar", await fresh.locator(".sheet").isVisible());
  await fresh.keyboard.press("Escape");
  await fresh.waitForTimeout(400);
  await fresh.locator("nav").getByText("Library").click();
  await fresh.getByRole("tab", { name: "Wildlife" }).click();
  await fresh.getByRole("tab", { name: "Not yet" }).click();
  await fresh.locator(".long-reef .family", { hasText: "Sea slugs" }).click();
  const slugs = await fresh.locator(".family-card section button").count();
  await fresh.locator(".family-card section button").first().click();
  ok("a family opens, and so does everyone in it", slugs > 1 && (await fresh.locator(".animal-card").isVisible()));
  await fresh.locator(".animal-card .close").click();
  ok("and you come back to the family", await fresh.locator(".family-card").isVisible());
  await fresh.keyboard.press("Escape");
  await fresh.waitForTimeout(200);
  const kinds = () => fresh.locator(".long-reef section button").count();
  const everyone = await kinds();
  await fresh.getByRole("button", { name: "Filter", exact: true }).click();
  await fresh.locator(".wild-filter .chip", { hasText: "At night" }).click();
  await fresh.locator(".wild-filter .primary").click();
  ok("a filter leaves the night animals", (await kinds()) < everyone && (await fresh.locator(".long-reef button", { hasText: "Anthias" }).count()) === 0);
  await fresh.getByRole("button", { name: "Take away At night" }).click();
  await fresh.getByLabel("Find an animal").fill("chelonia");
  ok("the search knows other names, and looks in the other tab too", (await kinds()) + (await fresh.locator(".elsewhere").count()) === 1);
  await fresh.getByLabel("Find an animal").fill("Loch monster");
  ok("a name nobody has can be added", await fresh.getByText("I saw this one").isVisible());
  await fresh.getByLabel("Find an animal").fill("");
  await fresh.getByRole("radio", { name: "Night" }).click();
  ok("the reef gets dark, and the night animals light up", (await fresh.locator(".at-night .awake").count()) > 0 && (await kinds()) === everyone);
  await fresh.locator("nav").getByText("Logs").click();
  await fresh.getByLabel("Add", { exact: true }).click();
  await fresh.locator(".plus-menu").getByText("Log a dive").click();
  await fresh.getByLabel("Search, or type any animal").fill("Nemo");
  await fresh.getByText("Log this dive").click();
  await turn(fresh, "Found");
  await fresh.locator(page).getByText("Nemo").click();
  await fresh.getByText("Edit name or group").click();
  await fresh.locator(".animal-form input").first().fill("clownfish");
  await fresh.getByText("Make them one").click();
  await fresh.waitForTimeout(300);
  const renamed = () => fresh.locator(`${page} .page-found`).getByText("Clownfish").count();
  ok("another name joins the animal it is", (await renamed()) === 1);
  await fresh.getByText("Undo").click();
  ok("and undo brings it back", (await renamed()) === 0);
  await fresh.keyboard.press("Escape");
  await fresh.waitForTimeout(300);
  await fresh.locator("nav").getByText("Stats").click();
  await fresh.getByRole("tab", { name: "Badges" }).click();
  await fresh.locator(".medals button", { hasText: "Countries" }).click();
  ok("a medal tells how far the next one is", (await fresh.locator(".badge-card .metals li").count()) === 5);
  await fresh.keyboard.press("Escape");
  await fresh.locator("nav").getByText("Library").click();
  await fresh.getByRole("tab", { name: "Places" }).click();
  await fresh.locator(".world button", { hasText: "3" }).first().click();
  ok("the map comes closer, with the dives below it", (await fresh.locator(".world .whole").isVisible()) && (await fresh.locator(".land-in > button").count()) === 3);
  await fresh.locator("nav").getByText("Library").click();
  await fresh.getByRole("tab", { name: "Wildlife" }).click();
  await fresh.getByText("Who else?").click();
  ok("the card to add an animal fits on the screen", await fresh.locator(".animal-form").evaluate((card) => card.scrollWidth <= card.clientWidth));
  await fresh.keyboard.press("Escape");
  await fresh.waitForTimeout(300);
  await fresh.getByRole("tab", { name: "Not yet" }).click();
  await fresh.locator(".long-reef button", { hasText: "Ornate wrasse" }).click();
  ok("a plate has a number for everything it points at", (await fresh.locator(".plate .number").count()) === (await fresh.locator(".marks li").count()));
  await fresh.getByRole("tab", { name: "Biology" }).click();
  ok("the classification goes down to the species", await fresh.locator(".ranks").getByText("T. pavo").isVisible());
  await fresh.getByRole("tab", { name: "My records" }).click();
  await fresh.getByText("I saw this one").click();
  await fresh.getByRole("button", { name: "Save", exact: true }).click();
  await fresh.keyboard.press("Escape");
  // Closing goes through Back, and a reload in the same instant would be cut off by it.
  await fresh.waitForTimeout(300);
  await fresh.reload();
  await fresh.locator("nav").getByText("Library").click();
  await fresh.getByRole("tab", { name: "Wildlife" }).click();
  ok("an animal without a dive counts as met", await fresh.locator(".long-reef button", { hasText: "Ornate wrasse" }).isVisible());
  await fresh.context().close();
  await c.setOffline(true);
  await p.reload();
  ok("opens offline", await p.locator(".home-button").isVisible());
  await nav("Library");
  await p.getByRole("tab", { name: "Wildlife" }).click();
  await p.getByRole("tab", { name: "Not yet" }).click();
  await p.waitForTimeout(400);
  ok(
    "picture offline",
    await p.evaluate(() => {
      const i = document.querySelector(".long-reef img");
      return !!i && i.naturalWidth > 0;
    }),
  );
  await nav("Home").catch(() => p.locator(".home-button").click());
  await c.setOffline(false);

  // Text has to be easy to read in every colour, light and dark.
  const pairs = [
    ["muted", "color-mix(in srgb,var(--band) 34%,var(--page))"],
    ["strong", "var(--tab)"],
    ["on-brand", "var(--brand)"],
    ["on-pale", "var(--pale)"],
    ["danger", "var(--card)"],
    ["on-glow", "var(--glow)"],
    ["on-glow", "var(--trail-2)"],
    ["muted", "color-mix(in srgb,var(--ray) 12%,var(--top))"],
    ["strong", "color-mix(in srgb,var(--ray) 12%,var(--top))"],
    ["muted", "var(--page)"],
    ["strong", "var(--w1b)"],
    ["ink", "var(--w1b)"],
    ["muted", "var(--w1)"],
    ["muted", "var(--card)"],
    ["muted", "color-mix(in srgb,var(--mid) 16%,var(--panel))"],
  ]
    .map(([text, back]) => [`var(--${text})`, back])
    .concat([
      ["#fff", "var(--w2)"],
      ["#fff", "color-mix(in srgb,#fff 12%,var(--w2))"],
    ]);
  const hard = await p.evaluate((pairs) => {
    const x = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const probe = document.body.appendChild(document.createElement("i"));
    const light = (colour) => {
      probe.style.color = colour;
      x.clearRect(0, 0, 1, 1);
      x.fillStyle = getComputedStyle(probe).color;
      x.fillRect(0, 0, 1, 1);
      const [r, g, b] = [...x.getImageData(0, 0, 1, 1).data].map((n) => (n / 255 <= 0.03928 ? n / 255 / 12.92 : ((n / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const found = [];
    for (const accent of ["reef", "ocean", "coral", "kelp", "dusk", "solarized"])
      for (const theme of ["light", "dark"]) {
        Object.assign(document.documentElement.dataset, { accent, theme });
        for (const [text, back] of pairs) {
          const [high, low] = [light(text), light(back)].sort((a, b) => b - a);
          if ((high + 0.05) / (low + 0.05) < 4.5) found.push(`${accent} ${theme}: ${text} on ${back}`);
        }
      }
    return found;
  }, pairs);
  ok(`text is easy to read in every colour ${hard.join(", ")}`, !hard.length);
  await others;
  ok(`no errors ${errors.join(", ")}`, !errors.length);
  await b.close();
}

server.listen(0, "127.0.0.1", () =>
  run(`http://127.0.0.1:${server.address().port}/`)
    .catch((error) => {
      wrong++;
      console.log(error.message.slice(0, 1500));
    })
    .finally(() => {
      console.log(wrong ? `${wrong} wrong` : "all good");
      process.exit(wrong ? 1 : 0);
    }),
);
