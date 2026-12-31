// Two devices and an invented database: what one logs, the other gets. Used by app.cjs.
const day = 86_400;
const token = (uid) => [{ alg: "HS256" }, { sub: uid, exp: Math.floor(Date.now() / 1000) + day, role: "authenticated" }].map((part) => Buffer.from(JSON.stringify(part)).toString("base64url")).join(".") + ".c2ln";

module.exports = async function sync(browser, address, ok, errors) {
  const table = new Map();
  const asked = [];
  let down = false;
  // A database from before there were photos refuses them.
  let old = true;
  let secret = null;
  let wide = false;
  const key = token("diver");
  const device = async (hash = "") => {
    const c = await browser.newContext({ viewport: { width: 360, height: 780 } });
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
    await c.route("https://*.supabase.co/**", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      const answer = (body, status = 200) => route.fulfill({ status, headers: cors, contentType: "application/json", body: JSON.stringify(body) });
      if (request.method() === "OPTIONS") return route.fulfill({ status: 200, headers: cors });
      if (down) return answer({ message: "down" }, 500);
      if (url.pathname.endsWith("/user") && request.method() === "PUT") secret = request.postDataJSON().password;
      if (url.pathname.endsWith("/token")) return request.postDataJSON().password === secret ? answer({ access_token: key, refresh_token: "r", expires_in: day, token_type: "bearer", user: { id: "diver", email: "diver@example.com" } }) : answer({ code: 400, error_code: "invalid_credentials", msg: "Invalid login credentials" }, 400);
      if (url.pathname.endsWith("/user")) return answer({ id: "diver", email: "diver@example.com", aud: "authenticated" });
      if (url.pathname.endsWith("/otp")) { asked.push({ ...request.postDataJSON(), to: url.searchParams.get("redirect_to") }); return answer({}); }
      if (!url.pathname.endsWith("/deepdive_log")) return answer({});
      const [kind, id] = [url.searchParams.get("kind"), url.searchParams.get("id")];
      const rows = [...table.values()].filter((row) => (kind === "neq.photo" ? row.kind !== "photo" : !kind || kind === `eq.${row.kind}`) && (!id || (id.startsWith("in.") ? id.includes(row.id) : id === `eq.${row.id}`)));
      if (request.method() === "GET") return answer(rows);
      if (request.method() === "DELETE") { if (kind !== "eq.photo" || !id) wide = true; for (const row of rows) table.delete(`${row.kind}/${row.id}`); return answer([]); }
      const sent = [request.postDataJSON()].flat();
      if (old && sent.some((row) => row.kind === "photo")) return answer({ code: "23514", message: "violates check constraint" }, 400);
      for (const row of sent) table.set(`${row.kind}/${row.id}`, row);
      return answer([], 201);
    });
    const p = await c.newPage();
    p.setDefaultTimeout(6000);
    p.on("pageerror", (error) => errors.push(`sync: ${error.message}`));
    await p.goto(address + hash);
    return p;
  };
  const link = `#access_token=${key}&refresh_token=r&expires_in=${day}&token_type=bearer&type=magiclink`;
  const until = async (test) => { for (let tries = 0; tries < 60; tries++) { if (await test()) return true; await new Promise((done) => setTimeout(done, 100)); } return false; };
  const stored = (p) => p.evaluate(() => { try { return JSON.parse(localStorage.getItem("dd-dives") || "[]"); } catch { return []; } }).then((dives) => dives.filter((dive) => !dive.example).map((dive) => `${dive.place}: ${dive.note}`).sort().join(", "));
  const put = (p, change, more) => p.evaluate(change, more);
  const look = (p) => p.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  const dive = (id, place, changed) => ({ id, place, date: "2026-05-01", note: "", changed, made: 1 });

  const guest = await device();
  await guest.getByRole("button", { name: "Settings" }).click();
  await guest.getByRole("tab", { name: "Data" }).click();
  await guest.getByRole("button", { name: /^Sync/ }).click();
  await guest.getByLabel("Your email").fill("diver@example.com");
  await guest.getByRole("button", { name: "Email me a link" }).click();
  await guest.getByText("Check your email").waitFor();
  ok("asks for a sign-in link that leads back here, without making accounts", asked.length === 1 && asked[0].to === address && asked[0].create_user === false);

  await guest.evaluate((one) => localStorage.setItem("dd-dives", JSON.stringify([one])), dive("one", "Pier", 1));
  await guest.goto("about:blank");
  await guest.goto(address + link);
  ok("the link signs in, and the dives go to the database", await until(() => table.has("dive/one")) && !guest.url().includes("access_token"));

  const other = await device(link);
  ok("another device gets them", await until(async () => (await stored(other)) === "Pier: "));
  await other.getByRole("button", { name: "Settings" }).click();
  await other.getByRole("tab", { name: "Profile" }).click();
  await other.getByLabel("Name", { exact: true }).fill("Robin");
  await other.getByLabel("PADI diver number").focus();
  ok("a name goes there by itself", await until(() => table.get("profile/me")?.data.name === "Robin"));
  await look(guest);
  ok("and arrives", await until(() => guest.evaluate(() => localStorage.getItem("dd-profile")?.includes("Robin"))));

  // A photo: refused by an old database, then sent, and then on the other device too.
  const photo = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
  await put(guest, (data) => new Promise((done) => {
    const dives = JSON.parse(localStorage.getItem("dd-dives"));
    localStorage.setItem("dd-dives", JSON.stringify([{ ...dives[0], photos: ["photo-one"], changed: Date.now() }]));
    const asked = indexedDB.open("deepdive", 1);
    asked.onupgradeneeded = () => asked.result.createObjectStore("photos");
    asked.onsuccess = () => { const step = asked.result.transaction("photos", "readwrite"); step.objectStore("photos").put(data, "photo-one"); step.oncomplete = () => done(); };
  }), photo);
  await look(guest);
  ok("an old database keeps the dive without its photo", await until(() => table.get("dive/one").data.photos?.[0] === "photo-one") && !table.has("photo/photo-one"));
  old = false;
  await look(guest);
  ok("a photo goes to the database", await until(() => table.get("photo/photo-one")?.data.image === photo));
  await look(other);
  ok("and arrives on the other device", await until(() => put(other, () => new Promise((done) => { const asked = indexedDB.open("deepdive", 1); asked.onsuccess = () => { const got = asked.result.transaction("photos").objectStore("photos").get("photo-one"); got.onsuccess = () => done(Boolean(got.result)); }; }))));

  // A photo with a buddy belongs to no dive, and still goes along.
  await put(guest, (data) => new Promise((done) => {
    const profile = JSON.parse(localStorage.getItem("dd-profile"));
    localStorage.setItem("dd-profile", JSON.stringify({ ...profile, changed: Date.now(), cards: [{ kind: "buddy", name: "Sam", changed: Date.now(), photo: "photo-sam" }] }));
    const asked = indexedDB.open("deepdive", 1);
    asked.onsuccess = () => { const step = asked.result.transaction("photos", "readwrite"); step.objectStore("photos").put(data, "photo-sam"); step.oncomplete = () => done(); };
  }), photo);
  await look(guest);
  ok("a photo with a buddy goes to the database", await until(() => table.get("photo/photo-sam")?.data.image === photo));
  await look(other);
  ok("and arrives too", await until(() => put(other, () => new Promise((done) => { const asked = indexedDB.open("deepdive", 1); asked.onsuccess = () => { const got = asked.result.transaction("photos").objectStore("photos").get("photo-sam"); got.onsuccess = () => done(Boolean(got.result)); }; }))));

  await put(other, () => localStorage.setItem("dd-dives", "[]"));
  await look(other);
  ok("deleted here is deleted there", await until(() => table.get("dive/one").deleted));
  await look(guest);
  ok("and on the other device", await until(async () => (await stored(guest)) === ""));

  down = true;
  await guest.evaluate((one) => localStorage.setItem("dd-dives", JSON.stringify([one])), dive("two", "Wreck", 2));
  await look(guest);
  await guest.getByRole("button", { name: "Settings" }).click();
  await guest.getByRole("tab", { name: "Data" }).click();
  await until(() => guest.getByText(/Up to date since|Syncing/).count().then((count) => !count));
  ok("a database that is down loses nothing", (await stored(guest)) === "Wreck: " && !table.has("dive/two"));
  down = false;
  await look(guest);
  ok("and it is sent later", await until(() => table.has("dive/two")));

  await guest.evaluate(() => localStorage.setItem("dd-dives", "[{broken"));
  await guest.goto(address);
  ok("a damaged log comes back from the database", await until(async () => (await stored(guest)) === "Wreck: ") && !table.get("dive/two").deleted);

  await guest.getByRole("button", { name: "Settings" }).click();
  await guest.getByRole("tab", { name: "Data" }).click();
  await guest.getByText("Up to date since").waitFor();
  if (process.env.SHOT) await guest.screenshot({ path: `${process.env.SHOT}/sync-in.png` });
  await guest.getByRole("button", { name: /^Sync/ }).click();
  await guest.getByText("Signed in as diver@example.com").waitFor();
  if (process.env.SHOT) await guest.screenshot({ path: `${process.env.SHOT}/sync-card.png` });
  await guest.getByRole("button", { name: "Choose a password" }).click();
  await guest.getByLabel("New password").fill("coral-reef-9");
  if (process.env.SHOT) { await guest.waitForTimeout(600); await guest.screenshot({ path: `${process.env.SHOT}/pw-new.png` }); }
  await guest.getByRole("button", { name: "Save password" }).click();
  await guest.getByText("Your password is saved").waitFor();
  await guest.getByRole("button", { name: /^Sync/ }).click();
  await guest.getByRole("button", { name: "Sign out" }).click();
  await guest.getByText("Sign in to have your dives on every device").waitFor();
  ok("signing out keeps the dives here", (await stored(guest)) === "Wreck: " && !table.get("dive/two").deleted);
  await guest.getByRole("button", { name: /^Sync/ }).click();
  await guest.getByLabel("Your email").fill("diver@example.com");
  await guest.getByLabel("Your password").fill("wrong-one");
  if (process.env.SHOT) { await guest.waitForTimeout(600); await guest.screenshot({ path: `${process.env.SHOT}/pw-in.png` }); }
  await guest.getByRole("button", { name: "Sign in", exact: true }).click();
  await guest.getByText("don’t belong together").waitFor();
  await guest.getByLabel("Your password").fill("coral-reef-9");
  await guest.getByRole("button", { name: "Sign in", exact: true }).click();
  await guest.getByText("Up to date since").waitFor();
  ok("a password signs in, and a wrong one does not", secret === "coral-reef-9" && asked.length === 1);
  await guest.goto("about:blank");
  await guest.goto(`${address}#error=access_denied&error_code=otp_expired`);
  await guest.getByText("That link has expired").waitFor();
  ok("an old link says so", !guest.url().includes("error"));
  await until(() => !table.has("photo/photo-one"));
  ok("the photo with a buddy stays", table.has("photo/photo-sam"));
  ok("a photo without a dive leaves the database, and nothing else does", !table.has("photo/photo-one") && table.has("dive/two") && !wide);
};
