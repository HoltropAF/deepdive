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
  ok("a course you already had is on the path", (await path.getByText("Open Water course").isVisible()) && (await path.locator(".whose").innerText()).includes("18 m"));
  ok("one calm card says how fresh you are", (await path.locator(".fresh-card").innerText()).includes("since your last dive") && (await path.locator("li").count()) === 2);
  const fresh = p.locator(".pop-card.fresh");
  await path.locator(".fresh-card").click();
  await fresh.locator("[data-line=going] > button").click();
  await p.locator(".before [data-line=when] > button").click();
  await p.getByLabel("First day").fill("2030-01-01");
  await p.keyboard.press("Escape");
  await path.locator(".fresh-card").click();
  ok("it tells what that means for the day you go", await fresh.getByText("5 years by then. Do a refresher first.").isVisible());
  await fresh.locator("[data-line=again] > button").click();
  ok("a refresher from a note is in the list, with the break before it", await fresh.getByText("8 Oct 2024 · back after 2 years").isVisible());
  await p.keyboard.press("Escape");
  ok("no sideways scroll", await p.evaluate(() => document.documentElement.scrollWidth <= 360));

  // The next course, with its modules.
  await path.locator(".next button").click();
  const ahead = p.locator(".courses");
  ok("the whole way ahead, with how far you are", await ahead.getByText("0 of 5 specialties, 6 of 50 dives").isVisible());
  await ahead.getByText("Advanced Open Water").click();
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
  ok("while a course is going on, nothing comes next", (await path.locator(".next").innerText()).includes("Add a course"));
  ok("and on the path", await path.getByText("1 of 5 modules").isVisible());

  // A refresher without a dive.
  await path.locator(".fresh-card").click();
  await fresh.locator("[data-line=again] > button").click();
  await fresh.getByText("Add a refresher").click();
  await p.getByText("No, without a dive").click();
  await p.locator("[data-line=passed] > button").click();
  await p.getByLabel("Date", { exact: true }).fill("2023-05-05");
  await p.getByText("Make this group").click();
  await p.keyboard.press("Escape");
  await path.locator(".fresh-card").click();
  await fresh.locator("[data-line=again] > button").click();
  ok("a refresher without a dive counts too", (await fresh.getByText("5 May 2023 · back after 8 months").isVisible()) && (await path.locator("li").count()) === 3);

  // A refresher that was not one, and one on another dive.
  await fresh.locator(".option").filter({ hasText: "8 Oct 2024" }).click();
  await p.locator(".table-head").getByText("Edit").click();
  await p.locator("[data-line=module] > button").click();
  await p.locator("[data-line=module] .option[aria-pressed=true]").click();
  await p.locator(".form-bar").getByText("Save").click();
  await p.keyboard.press("Escape");
  await path.locator(".fresh-card").click();
  ok("what was not a refresher can go", await fresh.getByText("1, last 5 May 2023").isVisible());
  await p.keyboard.press("Escape");

  // More than one stop on the way up.
  await p.getByLabel("Add", { exact: true }).click();
  await p.locator(".plus-menu").getByText("Log a dive").click();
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
  const choose = async (name) => { await nav("Settings"); await p.getByRole("tab", { name: "Profile" }).click(); await p.getByRole("radio", { name }).click(); };
  const number = p.getByLabel(/^(PADI|SSI) diver number$/);
  await choose("PADI");
  await number.fill("P-123");
  await choose("SSI");
  ok("each has its own number", (await number.inputValue()) === "");
  await nav("Logs");
  ok("SSI starts its own line", (await path.locator(".whose").innerText()).startsWith("SSI") && (await path.getByText("Open Water course").count()) === 0);
  ok("a ReActivate stays a ReActivate", (await path.getByText("Scuba Skills Update").count()) === 0);
  await path.locator(".next button").click();
  await ahead.getByText("Another course, or your own").click();
  ok("SSI has its own names", (await p.locator(".courses").getByText("Diver Stress & Rescue").isVisible()) && (await p.locator(".courses").getByText("Adventure Diver").count()) === 0);
  await p.locator(".courses").getByText("Diver Stress & Rescue").click();
  await p.locator(".form [data-line=number] > button").click();
  await p.getByLabel("Certificate number", { exact: true }).fill("S-456");
  await p.getByText("Make this group").click();
  ok("a certificate can have its number", await p.locator(".sheet").getByText("S-456").isVisible());
  await p.keyboard.press("Escape");
  ok("the new one is on the line of SSI", await path.getByText("Diver Stress & Rescue", { exact: true }).isVisible());
  // Closing goes through Back, and a reload in the same instant would be cut off by it.
  await p.waitForTimeout(300);
  await p.reload();
  await nav("Logs");
  ok("the choice is kept", (await path.locator(".whose").innerText()).startsWith("SSI"));
  await choose("PADI");
  ok("and so does the number", (await number.inputValue()) === "P-123");
  await nav("Logs");
  ok("and PADI comes back as it was", (await path.getByText("Open Water course").isVisible()) && (await path.getByText("Diver Stress & Rescue").count()) === 0);
  // Both at the same time: two lines, each with its own courses, next step and number.
  await choose("Both");
  ok("both have their number", (await p.getByLabel("PADI diver number").inputValue()) === "P-123" && (await p.getByLabel("SSI diver number").count()) === 1);
  await p.getByLabel("SSI diver number").fill("S-789");
  await nav("Logs");
  const lines = path.locator(".paths section");
  ok("PADI and SSI stand under each other", (await lines.count()) === 2 && (await lines.first().getByText("Open Water course").isVisible()) && (await lines.last().getByText("Diver Stress & Rescue", { exact: true }).isVisible()) && (await lines.last().getByText("Open Water course").count()) === 0);
  await lines.last().locator(".next button").click();
  await p.getByText("What comes next with SSI").waitFor();
  await p.locator(".courses").getByText("Another course, or your own").click();
  await p.locator(".courses").getByText("Open Water Diver", { exact: true }).click();
  ok("a new course is with the one you chose", (await p.getByRole("radiogroup", { name: "Course of" }).getByRole("radio", { name: "SSI" }).getAttribute("aria-checked")) === "true");
  await p.getByText("Make this group").click();
  await p.keyboard.press("Escape");
  ok("and stands on that line", (await lines.last().locator("li").count()) === 3 && (await lines.first().getByText("Open Water Diver", { exact: true }).count()) === 0);
  // A course that is in no list: you type it yourself.
  await lines.first().locator(".next button").click();
  await p.locator(".courses").getByText("Another course, or your own").click();
  ok("adding your own is right there", await p.locator(".courses").getByText("Add your own").isVisible());
  await p.getByLabel("Course", { exact: true }).fill("wreck");
  ok("typing finds a specialty too", await p.locator(".courses").getByText("Wreck", { exact: true }).isVisible());
  await p.getByLabel("Course", { exact: true }).fill("Cave survey, level 2");
  await p.locator(".courses").getByText("Add “Cave survey, level 2”").click();
  await p.getByLabel("I can go to, m").fill("35");
  await p.getByText("Make this group").click();
  await p.keyboard.press("Escape");
  ok("your own course is on the line, with its depth", (await lines.first().getByText("Cave survey, level 2").isVisible()));
  // And the same for a module.
  await lines.first().getByText("Advanced Open Water").click();
  await p.locator(".modules li:not([data-done]) button").last().click();
  await p.locator("[data-line=module] > button").click();
  ok("a module of your own is right there too", await p.locator("[data-line=module] .menu").getByText("Add your own").isVisible());
  await p.getByLabel("Module", { exact: true }).fill("Ghost net cleaning");
  await p.locator("[data-line=module] .menu").getByText("Add “Ghost net cleaning”").click();
  await p.getByText("Log this dive").click();
  await p.locator(".log-page").getByText("Ghost net cleaning").first().waitFor();
  await p.keyboard.press("Escape");
  await p.waitForTimeout(300);
  ok("and it is in the course", await p.locator(".modules").getByText("Ghost net cleaning").isVisible());
  await p.keyboard.press("Escape");
  await path.getByLabel("Your card to show").click();
  const pass = await p.locator(".to-show .pass").innerText();
  ok("your card has both numbers", pass.includes("P-123") && /S-(456|789)/.test(pass));
  await p.keyboard.press("Escape");
  await c.close();
};
