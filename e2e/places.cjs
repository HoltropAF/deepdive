// A trip you plan stands on the world map, and you can look up its place. The street map itself answers from here, not from the internet.
const answer = [{ name: "Small Island", display_name: "Small Island, Somewhere, Malaysia", lat: "4.5", lon: "118.2", address: { country: "Malaysia" } }, { name: "Small Island", display_name: "Small Island, Queensland, Australia", lat: "-20", lon: "148", address: { country: "Australia" } }];
module.exports = async (browser, address, ok, errors) => {
  const c = await browser.newContext({ viewport: { width: 384, height: 832 }, serviceWorkers: "block" });
  const asked = [];
  await c.route("https://nominatim.openstreetmap.org/**", (route) => { asked.push(new URL(route.request().url()).searchParams.get("q")); return route.fulfill({ json: answer, headers: { "access-control-allow-origin": "*" } }); });
  await c.route("https://tile.openstreetmap.org/**", (route) => route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><path fill="#abc" d="M0 0h256v256H0z"/></svg>' }));
  const p = await c.newPage();
  p.setDefaultTimeout(6000);
  p.on("pageerror", (error) => errors.push(error.message));
  await p.goto(address);
  await p.evaluate(() => {
    const day = (more) => new Date(Date.now() + more * 864e5).toISOString().slice(0, 10);
    localStorage.setItem("dd-profile", JSON.stringify({ trips: [{ id: "a", date: day(20), until: day(25), area: "Small Island" }, { id: "b", date: day(60), until: "", area: "Bali, Indonesia" }] }));
  });
  await p.reload();
  await p.locator(".bottom-nav").getByText("Library").click();
  await p.getByRole("tab", { name: "Places" }).click();
  ok("a planned trip stands on the world map", (await p.locator(".world .planned").count()) === 1 && (await p.locator(".lands .land").count()) === 2 && asked.length === 0);
  await p.locator(".lands .land").first().click();
  await p.locator(".before .find-link").click();
  ok("the map has a pin for each place of that name", (await p.locator(".place-map .pin").first().waitFor(), await p.locator(".place-map .pin").count()) === 2);
  await p.locator(".place-map .pin").first().click();
  await p.locator(".place-map img").first().waitFor({ state: "attached" });
  ok("you look its place up and choose the right one", asked.join() === "Small Island" && (await p.evaluate(() => JSON.parse(localStorage.getItem("dd-profile")).found["small island, malaysia"].lon)) === 118.2);
  await p.locator(".before .close").first().click();
  ok("and then it is on the map too", (await p.locator(".world .planned").count()) === 2 && (await p.locator(".lost").count()) === 0);
  // Bali lies at 82.1 percent of the width, whatever else is near it.
  ok("a flag stays exactly on its place", Math.abs((await p.locator(".world .planned", { hasText: "" }).evaluateAll((all) => all.map((one) => parseFloat(one.style.left)))).sort((a, b) => a - b)[0] - 82.1) < 0.2);
  const rows = await p.locator(".small-lands .land").evaluateAll((all) => all.map((one) => one.offsetHeight));
  ok("the list has one small line for each", rows.every((high) => high <= 40));
  await c.close();
};
