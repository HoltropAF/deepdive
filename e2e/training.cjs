// Courses, modules and refreshers. Used by app.cjs.
module.exports = async function training(browser, address, ok, errors) {
  const c = await browser.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: "reduce" });
  await c.addInitScript(() => { if (localStorage.getItem("dd-story") === null) localStorage.setItem("dd-story", "false"); });
  const p = await c.newPage();
  p.setDefaultTimeout(5000);
  p.on("pageerror", (error) => errors.push(error.message));
  await p.goto(address);
  const day = (id, date, more = {}) => ({ id, date, place: `Site ${id}`, made: 1, changed: 1, depth: 12, minutes: 40, ...more });
  await p.evaluate((dives) => {
    localStorage.setItem("dd-dives", JSON.stringify(dives));
    localStorage.setItem("dd-groups", JSON.stringify([{ id: "ow", name: "Open Water course", kind: "course", changed: 1 }, { id: "lagoon", name: "Lagoon", kind: "trip", changed: 1 }]));
  }, [day("a", "2022-09-01", { group: "ow" }), day("b", "2022-09-01", { group: "ow" }), day("c", "2022-09-02", { group: "ow" }), day("d", "2022-09-02", { group: "ow" }), day("e", "2024-10-08", { group: "lagoon", note: "Including ReActivate." }), day("f", "2024-10-09", { group: "lagoon" })]);
  await p.reload();
  const nav = (name) => p.locator(".bottom-nav").getByText(name).click();
  const view = (name) => p.getByRole("tab", { name, exact: true }).click();
  await nav("Logs");
  await view("Training");
  const path = p.locator(".training");
  ok("a course you already had is on the path", (await path.getByText("Open Water course").isVisible()) && (await path.getByText("to 18 m", { exact: true }).isVisible()));
  ok("a refresher stands apart from the courses", (await path.locator("li").count()) === 2 && (await path.getByText("1, last 8 Oct 2024").isVisible()));
  ok("a count of how long ago, and what to do", (await path.locator(".count").innerText()).includes("since your last dive") && (await path.locator(".fresh").getByText(/refresher before your next dive|good idea/).count()) > 0);
  await path.locator("[data-line=again] > button").click();
  ok("the list opens, with the break before it", await path.getByText("8 Oct 2024 · back after 2 years").isVisible());
  await path.locator("[data-line=again] > button").click();
  await path.locator("[data-line=going] > button").click();
  await p.getByLabel("Date you go diving").fill("2030-01-01");
  ok("it tells what that means for the day you go", await path.getByText("5 years by then. Do a refresher first.").isVisible());
  ok("no sideways scroll", await p.evaluate(() => document.documentElement.scrollWidth <= 360));

  // The next course, with its modules.
  await path.locator(".next button").click();
  ok("the next course is filled in", (await p.getByLabel("Name", { exact: true }).inputValue()) === "Advanced Open Water");
  await p.getByText("Make this group").click();
  ok("a course shows its modules", (await p.locator(".sheet").getByText("0 of 5 modules").isVisible()) && (await p.locator(".modules li").count()) === 5);
  await p.locator(".modules button").first().click();
  await p.locator("[data-line=module] > button").click();
  ok("the modules of PADI", await p.locator("[data-line=module] .menu").getByText("Peak performance buoyancy").isVisible());
  await p.locator("[data-line=module] .menu").getByText("Deep, always part of it").click();
  await p.getByText("Log this dive").click();
  await p.locator(".log-book .cover").waitFor({ state: "hidden" });
  ok("the module is in the logbook", await p.locator(".log-page").getByText("Deep", { exact: true }).isVisible());
  await p.keyboard.press("Escape");
  await p.keyboard.press("Escape");
  ok("while a course is going on, nothing comes next", (await path.locator(".next").count()) === 0);
  ok("and on the path", await path.getByText("1 of 5 modules").isVisible());

  // A refresher without a dive.
  await path.locator("[data-line=again] > button").click();
  await path.getByText("Add a refresher").click();
  await p.getByText("No, without a dive").click();
  await p.locator("[data-line=passed] > button").click();
  await p.getByLabel("Date", { exact: true }).fill("2023-05-05");
  await p.getByText("Make this group").click();
  await p.keyboard.press("Escape");
  ok("a refresher without a dive counts too", (await path.getByText("5 May 2023 · back after 8 months").isVisible()) && (await path.locator("li").count()) === 2);

  // A refresher that was not one, and one on another dive.
  await path.locator(".option").filter({ hasText: "8 Oct 2024" }).click();
  await p.locator(".table-head").getByText("Edit").click();
  await p.locator("[data-line=module] > button").click();
  await p.locator("[data-line=module] .option[aria-pressed=true]").click();
  await p.locator(".form-bar").getByText("Save").click();
  await p.keyboard.press("Escape");
  ok("what was not training can go", (await path.getByText("8 Oct 2024").count()) === 0);

  // More than one stop on the way up.
  await p.getByLabel("Log a dive").click();
  await p.getByRole("switch", { name: "I made a safety stop" }).click();
  await p.getByLabel("Stop 1, m", { exact: true }).fill("5");
  await p.getByLabel("Stop 1, min").fill("3");
  await p.getByText("Another stop").click();
  await p.getByLabel("Stop 2, m", { exact: true }).fill("12,5");
  await p.getByText("Log this dive").click();
  await p.locator(".log-page").getByText("12.5 m", { exact: true }).waitFor();
  ok("two stops, the deepest first", (await p.locator(".log-page .line").filter({ hasText: "Stop" }).allInnerTexts()).join(" ").replace(/\s+/g, " ") === "Stop 1 12.5 m Stop 2 5 m, 3 min");
  await p.keyboard.press("Escape");

  // PADI and SSI each have their own line, and their own number.
  const number = async (words) => { await path.locator("[data-line=number] > button").click(); await p.getByLabel("Diver number", { exact: true }).fill(words); await p.keyboard.press("Enter"); };
  const choose = async (name) => { await nav("Settings"); await p.getByRole("tab", { name: "Profile" }).click(); await p.getByRole("radio", { name }).click(); await nav("Logs"); };
  await number("P-123");
  await path.locator("[data-line=later] > button").click();
  ok("the whole way ahead, with how far you are", await path.getByText(/0 of 5 specialties, \d+ of 50 dives/).isVisible());
  await choose("SSI");
  ok("SSI starts its own line", (await path.locator(".whose").innerText()).startsWith("SSI") && (await path.getByText("Open Water course").count()) === 0 && (await path.getByText("2 courses with PADI").isVisible()));
  ok("without the number of PADI", (await path.getByText("P-123").count()) === 0);
  ok("a ReActivate stays a ReActivate", (await path.getByText("Scuba Skills Update").count()) === 0);
  await path.getByText("Add a course", { exact: true }).click();
  ok("SSI has its own names", (await p.locator(".courses").getByText("Diver Stress & Rescue").isVisible()) && (await p.locator(".courses").getByText("Adventure Diver").count()) === 0);
  await p.locator(".courses").getByText("Diver Stress & Rescue").click();
  await p.locator(".form [data-line=number] > button").click();
  await p.getByLabel("Certificate number", { exact: true }).fill("S-456");
  await p.getByText("Make this group").click();
  ok("a certificate can have its number", await p.locator(".sheet").getByText("S-456").isVisible());
  await p.keyboard.press("Escape");
  ok("the new one is on the line of SSI", await path.getByText("Diver Stress & Rescue", { exact: true }).isVisible());
  await p.reload();
  await nav("Logs");
  ok("the choice is kept", (await path.locator(".whose").innerText()).startsWith("SSI"));
  await choose("PADI");
  ok("and PADI comes back as it was", (await path.getByText("Open Water course").isVisible()) && (await path.getByText("P-123").isVisible()) && (await path.getByText("Diver Stress & Rescue").count()) === 0);
  await c.close();
};
