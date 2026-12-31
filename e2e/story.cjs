// Looking back at a dive, screen by screen, and the switch to the short version. Used by app.cjs.
module.exports = async function story(browser, address, ok, errors) {
  const c = await browser.newContext({ viewport: { width: 384, height: 780 } });
  const p = await c.newPage();
  p.setDefaultTimeout(5000);
  p.on("pageerror", (error) => errors.push(`story: ${error.message}`));
  p.on("console", (message) => message.type() === "error" && errors.push(`story: ${message.text()}`));
  const nav = (name) => p.locator(".bottom-nav").getByText(name).click();
  const choose = async (line, answer) => { await p.locator(`[data-line=${line}] > button`).click(); await p.locator(".menu").getByText(answer, { exact: true }).click(); };
  const screens = () => p.locator(".recap > section").evaluateAll((all) => all.map((one) => one.className).join(" "));

  await p.goto(address);
  await p.getByText("Log a dive").click();
  await p.getByLabel("Dive site").fill("Coral garden");
  await p.locator("[data-line=area] > button").click();
  await p.locator("[data-line=area] input").fill("Curaçao");
  await p.locator("[data-line=area] input").press("Enter");
  await choose("weather", "rain");
  // A 4 and a 9 are wider than a 1: no digit may be cut off.
  const cut = [];
  for (const number of ["44", "49", "9", "100", "28.5"]) {
    await p.getByLabel("Deepest, m", { exact: true }).fill(number);
    if (await p.getByLabel("Deepest, m", { exact: true }).evaluate((field) => { const pen = document.createElement("canvas").getContext("2d"); pen.font = getComputedStyle(field).font; return pen.measureText(field.value).width > field.clientWidth; })) cut.push(number);
  }
  ok("the big numbers fit in their field", cut.length === 0, cut.join());
  await p.getByLabel("Deepest, m", { exact: true }).fill("14");
  await p.getByLabel("Search, or type any animal").fill("Clownfish");
  await p.locator("textarea").fill("Nemo said hello.");
  await p.getByText("Log this dive").click();
  await p.locator(".party").waitFor();
  // An animal, a badge, a medal: tap through all of them.
  while (await p.locator(".party").count()) { await p.locator(".party").click({ timeout: 800 }).catch(() => {}); await p.waitForTimeout(80); }
  ok("a dive opens as a dive, with all its screens", (await screens()) === "start surface going-down reef coming-up table");
  ok("with the weather of that day", (await p.locator(".recap").getAttribute("data-weather")) === "rain" && (await p.locator(".recap .surface").getByText("rain").isVisible()));
  ok("your story is in it", await p.locator(".recap .told").getByText("Nemo said hello.").isVisible());
  const turn = (name) => p.locator(".book-tabs").getByRole("tab", { name }).click();
  await turn("Badges");
  const earned = await p.locator("[role=tabpanel].log-page .patches").innerText();
  ok("the logbook has a page with the badges of this dive, and how you got them", earned.includes("Found Nemo") && earned.includes("First bubbles") && earned.includes("Meet a clownfish"));
  ok("with where this dive was below, and no other place", (await p.locator(".log-page").getByText("Where you were").isVisible()) && (await p.locator(".page-places > div").count()) <= 2);
  // A swipe to the right turns a page back.
  await p.locator(".log-book").evaluate((book) => { const at = book.getBoundingClientRect(); for (const [type, x] of [["pointerdown", 90], ["pointerup", 230]]) book.querySelector(".log-page").dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: "touch", clientX: x, clientY: at.top + 100 })); });
  ok("a swipe turns the page", (await p.locator(".book-tabs [aria-selected=true]").innerText()) === "Found");
  ok("a new animal says so", await p.locator(".page-found .why").getByText("new").first().isVisible());
  ok("a turned page is gone when it lies flat", await p.locator(".log-page.turning").waitFor({ state: "detached" }).then(() => true));
  ok("and nothing to fill in", (await p.locator(".recap :is(input,textarea)").count()) === 0);
  await p.locator(".recap .start .deeper").click();
  await p.waitForFunction(() => { const sheet = document.querySelector(".recap"); return Math.abs(sheet.scrollTop - sheet.querySelector(".surface").offsetTop) < 3; });
  ok("the arrow goes one screen down", true);
  await p.locator(".met-there").getByText("Clownfish").click();
  ok("an animal opens its card", await p.locator(".animal-card").isVisible());
  await p.keyboard.press("Escape");
  await p.locator(".recap .table-head").getByText("Edit").click();
  await p.getByLabel("Dive site").fill("Coral corner");
  await p.locator(".form-bar").getByText("Save").click();
  ok("edit works from here", (await p.locator(".recap h1").innerText()) === "Coral corner");
  await p.keyboard.press("Escape");
  ok("Escape closes it", (await p.locator(".recap").count()) === 0);
  await nav("Logs");
  await p.locator(".dive-card").filter({ hasText: "Coral corner" }).click();
  await p.locator(".recap").evaluate((sheet) => sheet.scrollTo({ top: sheet.querySelector(".table").offsetTop, behavior: "instant" }));
  ok("the logbook lies there closed", (await p.locator(".log-book[data-shut]").count()) === 1);
  await p.locator(".log-book:not([data-shut])").waitFor();
  await p.locator(".log-book .cover").waitFor({ state: "hidden" });
  ok("and opens by itself", true);
  ok("the page shows what you found", (await p.locator(".page-found button").count()) > 0 && (await p.locator(".page-scene .animal").count()) > 0);
  await p.locator(".page-found button").first().click();
  await p.locator(".animal-card").waitFor();
  await p.keyboard.press("Escape");
  await p.locator(".animal-card").waitFor({ state: "detached" });
  ok("the logbook is a page you can stay on", (await p.locator(".recap").count()) === 1);
  await p.mouse.move(190, 400);
  await p.mouse.wheel(0, 900);
  await p.locator(".recap").waitFor({ state: "detached" });
  ok("one more swipe closes the dive", await p.locator(".page h1").getByText("Logs").isVisible());

  // A dive with only a date has nothing to say about the weather or the reef.
  await p.locator(".home-button").click();
  await p.getByText("Log a dive").click();
  await p.getByText("Log this dive").click();
  ok("empty screens are left out", (await screens()) === "start table");
  ok("your logbook is only for looking", (await p.locator(".log-page :is(input, textarea)").count()) === 0 && (await p.locator(".recap .table-head").getByText("Edit").count()) === 1);
  await p.locator(".recap .table-head").getByText("Edit").click();
  await p.getByText("Delete this dive").click();
  await p.locator(".dive-down").waitFor({ state: "detached" });

  await nav("Settings");
  await p.getByRole("tab", { name: "Logs" }).click();
  await p.locator(".part summary", { hasText: "Extra views" }).click();
  await p.getByRole("switch", { name: "Dive again" }).click();
  await nav("Logs");
  await p.locator(".dive-card").filter({ hasText: "Coral corner" }).click();
  ok("switched off, a dive opens in the logbook, on the page of the dive", (await p.locator(".recap>section").count()) === 1 && (await p.locator(".book-tabs [role=tab]").count()) === 3 && (await p.locator(".log-page").getByText("Nemo said hello.").isVisible()));
  await p.locator(".log-book .cover").waitFor({ state: "hidden" });
  await p.setViewportSize({ width: 360, height: 420 });
  // A long throw from the top stops at the end of the page. Only the next swipe closes it.
  const thrown = () => p.locator(".recap").evaluate((sheet) => { sheet.style.scrollSnapType = "none"; sheet.dispatchEvent(new Event("touchstart", { bubbles: true })); sheet.scrollTo({ top: sheet.scrollHeight, behavior: "instant" }); return sheet.querySelector(".table").offsetHeight > sheet.clientHeight * 1.12; });
  const long = await thrown();
  await p.waitForTimeout(900);
  ok("a long throw does not close the logbook", long && (await p.locator(".recap").count()) === 1);
  await thrown();
  await p.locator(".recap").waitFor({ state: "detached" });
  ok("and the next swipe does", true);
  await p.setViewportSize({ width: 360, height: 740 });
  await p.locator(".dive-card").filter({ hasText: "Coral corner" }).click();
  await p.locator(".log-book .cover").waitFor({ state: "hidden" });
  await p.locator(".table-head").getByText("Edit").click();
  await p.getByText("Delete this dive").click();
  ok("deleting tells that badges go with it", await p.getByText(/Dive deleted, and \d+ badges with it/).waitFor().then(() => true));
  const secret = () => p.locator(".badge-grid button:not(.later)").filter({ hasText: "Trial and error" });
  await nav("Stats");
  await p.getByRole("button", { name: "Undo" }).click();
  await p.getByRole("tab", { name: "Badges" }).click();
  const show = (name) => p.getByRole("radio", { name }).click();
  await show(/^Badges/);
  const back = await p.locator(".badge-grid button:not(.later)").filter({ hasText: "Found Nemo" }).count();
  await show(/^Secrets/);
  ok("undo brings them back, and does not count", back === 1 && (await secret().count()) === 0);
  await nav("Logs");
  await p.locator(".dive-card").filter({ hasText: "Coral corner" }).click();
  await p.locator(".table-head").getByText("Edit").click();
  await p.getByText("Delete this dive").click();
  await p.getByText("Dive deleted").waitFor();
  await p.getByText("Dive deleted").waitFor({ state: "detached", timeout: 9000 });
  await p.locator(".home-button").click();
  await p.getByText("Log a dive").click();
  await p.getByText("Log this dive").click();
  await p.locator(".party").waitFor();
  while (await p.locator(".party").count()) { await p.locator(".party").click({ timeout: 800 }).catch(() => {}); await p.waitForTimeout(80); }
  await p.keyboard.press("Escape");
  await nav("Stats");
  await p.getByRole("tab", { name: "Badges" }).click();
  await show(/^Badges/);
  const lost = await p.locator(".badge-grid button.later").filter({ hasText: "Found Nemo" }).count();
  await show(/^Secrets/);
  ok("a badge you lost for good is trial and error", (await secret().innerText()).includes("1×") && lost === 1);
  await c.close();
};
