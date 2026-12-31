// Before you go: a day and a country, and the rest from your own dives. Used by app.cjs.
module.exports = async function before(browser, address, ok, errors) {
  const c = await browser.newContext({ viewport: { width: 360, height: 740 } });
  await c.addInitScript(() => { if (localStorage.getItem("dd-story") === null) localStorage.setItem("dd-story", "false"); });
  const p = await c.newPage();
  p.setDefaultTimeout(5000);
  p.on("pageerror", (error) => errors.push(error.message));
  await p.goto(address);
  await p.evaluate(() => {
    const dive = (id, date, more) => ({ id, date, place: `Site ${id}`, made: 1, changed: 1, group: "ow", ...more });
    localStorage.setItem("dd-dives", JSON.stringify([dive("a", "2024-05-01", { depth: 12, suit: "7 mm", weight: "8 kg" }), dive("b", "2024-05-02", { depth: 17.5, suit: "3 mm", weight: "4 kg", animals: ["Clownfish"] })]));
    localStorage.setItem("dd-groups", JSON.stringify([{ id: "ow", name: "Open Water", kind: "course", passed: "2024-05-02", number: "24A-99", school: "Reef Riders", changed: 1 }]));
    localStorage.setItem("dd-profile", JSON.stringify({ name: "Robin", level: "", before: 3 }));
  });
  await p.reload();
  const nav = (name) => p.locator(".bottom-nav").getByText(name).click();
  ok("Home says nothing without a trip", (await p.locator(".go-strip").count()) === 0);
  await nav("Logs");
  await p.getByRole("tab", { name: "Training", exact: true }).click();
  await p.locator(".fresh-card").click();
  await p.locator("[data-line=going] > button").click();
  const go = p.locator(".before");
  const day = await p.evaluate(() => { const soon = new Date(Date.now() + 42 * 864e5); return soon.toISOString().slice(0, 10); });
  await go.locator("[data-line=when] > button").click();
  await p.getByLabel("First day").fill(day);
  await go.locator("[data-line=where] > button").click();
  await p.getByLabel("Where", { exact: true }).fill("philip");
  await go.locator(".option").getByText("Philippines", { exact: true }).click();
  await go.getByText("Done").click();
  ok("it counts down", (await go.locator(".to-go").innerText()).replace(/\s+/g, " ").includes("6 weeks to go"));
  ok("a refresher first, after so long", await go.getByText("Do a refresher first").isVisible());
  ok("the weight you had last", await go.getByText("Ask for 4 kg").isVisible());
  const pass = await go.locator(".pass").innerText();
  ok("your card has it all", ["Robin", "Open Water Diver · PADI", "5", "17.5 m", "24A-99"].every((word) => pass.includes(word)));
  await go.getByText("Ask for 4 kg").click();
  ok("with your other suits", await p.locator(".pop-card").getByText("8 kg").isVisible());
  await p.keyboard.press("Escape");
  await go.locator(".pass-button").click();
  ok("a card to show", (await p.locator(".to-show").getByText("Reef Riders").isVisible()) && (await p.locator(".to-show").getByText("18 m", { exact: true }).isVisible()));
  await p.keyboard.press("Escape");
  await go.getByText("Who you could meet").click();
  const meet = p.locator(".could-meet");
  ok("twelve at first", (await meet.locator("li").count()) === 12);
  await meet.getByText(/All \d+ kinds/).click();
  ok("who lives there, without who you met", (await meet.getByText("Whale shark").isVisible()) && (await meet.getByText("Clownfish", { exact: true }).count()) === 0);
  await meet.getByLabel("I hope for Whale shark").click();
  await p.keyboard.press("Escape");
  ok("what you hope for", await go.getByText("You hope for whale shark").isVisible());
  await p.keyboard.press("Escape");
  await p.locator(".home-button").click();
  ok("Home counts down too", await p.locator(".go-strip").getByText("6 weeks until Philippines").isVisible());
  ok("no sideways scroll", await p.evaluate(() => document.documentElement.scrollWidth <= 360));
  // Closing goes through Back, and a reload in the same instant would be cut off by it.
  await p.waitForTimeout(300);
  await p.reload();
  await p.getByText("Log a dive").click();
  await p.getByLabel("Search, or type any animal").fill("Whale shark");
  await p.getByText("Log this dive").click();
  ok("the one you hoped for gets its moment", await p.locator(".party").getByText("The one you hoped for").waitFor().then(() => true));
  ok("and leaves the list", await p.evaluate(() => !JSON.parse(localStorage.getItem("dd-profile")).hopes));
  while (await p.locator(".party").count()) { await p.locator(".party").click({ timeout: 800 }).catch(() => {}); await p.waitForTimeout(80); }
  await p.keyboard.press("Escape");

  // A second one, from the form: that day is still to come.
  await nav("Logs");
  await p.getByRole("tab", { name: "Trips", exact: true }).click();
  ok("a trip that comes stands on top", await p.locator(".coming").getByText("Philippines").isVisible());
  const later = (days) => p.evaluate((many) => new Date(Date.now() + many * 864e5).toISOString().slice(0, 10), days);
  await p.getByLabel("Add", { exact: true }).click();
  await p.locator(".plus-menu").getByText("Log a dive").click();
  await p.locator("[data-line=date] > button").click();
  await p.getByLabel("Date", { exact: true }).fill(await later(90));
  ok("a day in the future is a plan", await p.getByText("That day is still to come.").isVisible());
  await p.locator(".hint-row .yes").click();
  ok("and takes the day along", !(await go.locator("[data-line=when]").innerText()).includes("add"));
  await p.getByLabel("Close").last().click();
  ok("two trips to come", (await p.locator(".coming button").count()) === 2);

  // On the way: the first dive makes it a trip in your logs, and the next one goes along.
  await p.evaluate(([from, until]) => { const me = JSON.parse(localStorage.getItem("dd-profile")); me.trips = [{ id: "now", date: from, until, area: "Malta" }]; localStorage.setItem("dd-profile", JSON.stringify(me)); }, [await later(-2), await later(5)]);
  // Closing goes through Back, and a reload in the same instant would be cut off by it.
  await p.waitForTimeout(300);
  await p.reload();
  await p.locator(".home-button").click();
  ok("Home knows which day it is", await p.locator(".go-strip").getByText("Malta, day 3 of 8").isVisible());
  const log = async (site) => { await p.getByText("Log a dive").click(); await p.getByLabel("Dive site").fill(site); };
  const done = async () => { await p.getByText("Log this dive").click(); await p.locator(".log-page").first().waitFor(); while (await p.locator(".party").count()) { await p.locator(".party").click({ timeout: 800 }).catch(() => {}); await p.waitForTimeout(80); } await p.keyboard.press("Escape"); };
  await log("Blue hole");
  ok("the place is filled in", (await p.locator("[data-line=area]").innerText()).includes("Malta"));
  await p.locator(".hint-row").filter({ hasText: "Part of your trip" }).getByText("Yes").click();
  await done();
  await log("The arch");
  ok("the next dive goes along by itself", (await p.locator("[data-line=group]").innerText()).includes("Malta 20"));
  await done();
  ok("both are in one trip", await p.evaluate(() => { const [dives, groups] = ["dd-dives", "dd-groups"].map((key) => JSON.parse(localStorage.getItem(key))); const trip = groups.find((one) => one.name.startsWith("Malta")); return dives.filter((one) => one.group === trip.id).length === 2; }));

  await p.locator(".home-button").click();
  await p.locator(".go-strip").click();
  await p.getByLabel("Change the day or the place").click();
  await go.getByText("I’m not going").click();
  ok("a trip can go", (await p.locator(".go-strip").count()) === 0);
  await c.close();
};
