// Names you used before, typos, and dives of the same week. Used by app.cjs.
module.exports = async function names(browser, address, ok, errors) {
  const c = await browser.newContext({ viewport: { width: 384, height: 780 } });
  await c.addInitScript(() => localStorage.getItem("dd-dives") || localStorage.setItem("dd-dives", JSON.stringify([
    { id: "one", date: "2026-08-01", place: "Coral corner", area: "Curaçao", school: "Blue Bay Divers", buddy: "Sam" },
    { id: "two", date: "2026-08-02", place: "House reef", area: "Curaçao", school: "Blue Bay Divers" },
  ])));
  const p = await c.newPage();
  p.setDefaultTimeout(5000);
  p.on("pageerror", (error) => errors.push(`names: ${error.message}`));
  p.on("console", (message) => message.type() === "error" && errors.push(`names: ${message.text()}`));
  const line = (id) => p.locator(`[data-line=${id}] > button`);
  const said = async (id) => (await line(id).getAttribute("aria-label")).split(": ")[1];
  const date = async (day) => { await line("date").click(); await p.getByLabel("Date", { exact: true }).fill(day); await line("date").click(); };

  await p.goto(address);
  await p.getByText("Log a dive").click();
  await p.getByLabel("Dive site").pressSequentially("coral");
  await p.locator(".menu.sites").getByText("Coral corner").click();
  ok("a dive site you know is offered, and brings its country", (await p.getByLabel("Dive site").inputValue()) === "Coral corner" && (await said("area")) === "Curaçao");
  await line("school").click();
  await p.getByLabel("School", { exact: true }).fill("Blue Bay Diverz");
  ok("a typo is asked about", await p.locator(".menu").getByText("Did you mean").isVisible());
  await p.getByLabel("School", { exact: true }).press("Enter");
  await p.locator(".hint-row").filter({ hasText: "Did you mean" }).getByText("Yes", { exact: true }).click();
  ok("and one tap puts it right", (await said("school")) === "Blue Bay Divers");
  await line("buddy").click();
  await p.getByRole("textbox", { name: "Buddy" }).fill("Robin");
  await p.locator(".menu").getByText("New: “Robin”").click();
  ok("a new name is new without a question", (await said("buddy")) === "Robin" && (await p.getByText("Did you mean").count()) === 0);

  ok("far apart in time, there is no trip to talk about", (await p.getByText("Together with").count()) === 0);
  await date("2026-08-04");
  await p.locator(".hint-row").getByText("Make a trip").click();
  ok("a trip gets its name from the place", (await p.locator(".form").last().getByLabel("Name").inputValue()) === "Curaçao");
  await p.getByText("Make this group").click();
  await p.locator(".form-bar").getByText("Save").click();
  await p.locator(".recap").waitFor();
  ok("all three dives are in it", await p.getByText("Curaçao, 3 of 3").isVisible());

  // Another one, in the same week, written in a hurry.
  while (await p.locator(".party").count()) { await p.locator(".party").click({ timeout: 800 }).catch(() => {}); await p.waitForTimeout(80); }
  await p.keyboard.press("Escape");
  await p.locator(".home-button").click();
  await p.locator(".toast").waitFor({ state: "detached" });
  await p.getByText("Log a dive").click();
  await date("2026-08-06");
  await line("area").click();
  await p.getByLabel("Country or area", { exact: true }).fill("CURACAO");
  await p.getByLabel("Country or area", { exact: true }).press("Enter");
  await p.locator(".hint-row").getByText("Add it").click();
  ok("the app sees which trip it belongs to", (await said("group")) === "Curaçao");
  await p.locator(".form-bar").getByText("Save").click();
  const kept = await p.evaluate(() => JSON.parse(localStorage.getItem("dd-dives")).map((dive) => dive.area).filter(Boolean));
  ok(`capitals make no second Curaçao (${kept.join(", ")})`, !kept.includes("CURACAO"));
  await c.close();
};
