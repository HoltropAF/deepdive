// A new version only starts when you say so: not by itself, and not by closing the app either.
module.exports = async (browser, address, ok, errors, newer) => {
  // Another name for the same server, so that the newer version is only there for this check.
  const own = address.replace("127.0.0.1", "localhost"), host = new URL(own).host;
  const c = await browser.newContext({ viewport: { width: 384, height: 832 } });
  const visit = async () => { const p = await c.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (error) => errors.push(error.message)); await p.goto(own); return p; };
  const version = (p) => p.evaluate(() => document.body.dataset.version || "");
  let p = await visit();
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  ok("a first visit says nothing about updates", (await p.locator(".update-bar").count()) === 0);
  newer.add(host);
  await p.reload();
  await p.locator(".update-bar").waitFor();
  ok("a new version is offered, not started", (await p.locator(".update-bar").innerText()).includes("9.9.9") && (await version(p)) === "");
  const [bar, button] = await Promise.all([p.locator(".update-bar").boundingBox(), p.getByText("Log a dive").boundingBox()]);
  ok("the bar covers no button", button.y + button.height <= bar.y);
  await p.locator(".update-bar").getByText("Later").click();
  ok("later leaves a dot at Settings", (await p.locator(".update-bar").count()) === 0 && (await p.locator(".bottom-nav .unseen").count()) === 1);
  await p.close();
  await new Promise((resolve) => setTimeout(resolve, 1500));
  p = await visit();
  await p.locator(".bottom-nav .unseen").waitFor();
  ok("closing the app does not update it", (await version(p)) === "" && (await p.locator(".update-bar").count()) === 0);
  await p.locator(".bottom-nav").getByText("Settings").click();
  await Promise.all([p.waitForEvent("load"), p.getByText("Update to 9.9.9").click()]);
  await p.locator(".bottom-nav").waitFor();
  ok("update brings the new version", (await version(p)) === "9.9.9" && (await p.locator(".update-bar, .bottom-nav .unseen").count()) === 0);
  await c.close();
};
