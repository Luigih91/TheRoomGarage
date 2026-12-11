import http from "node:http";
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { Readable } from "node:stream";
import { chromium } from "playwright";
import { createWorker } from "../staging/worker.js";

const preview = new URL(process.argv[2] ?? "http://127.0.0.1:4360");
assert.equal(preview.hostname, "127.0.0.1", "Il test usa una build locale");
const legacyCsp = process.argv.includes("--legacy-csp");
const fixture = { ASSETS: { fetch: request => {
  const source = new URL(request.url);
  return fetch(new URL(source.pathname + source.search, preview), { redirect: "manual", headers: { "Accept-Encoding": "identity" } });
} } };
let githubReply = { error: "incorrect_code_verifier" };
const worker = createWorker({
  authenticate: async () => ({ sub: "fixture" }),
  getToken: async () => Response.json(githubReply),
});
const server = http.createServer(async (req, res) => {
  try {
    const incoming = new URL(url + req.url);
    if (incoming.pathname === "/fixture-github-authorize") {
      const callback = new URL(url + "/oauth/callback");
      callback.searchParams.set("code", "fixture-code");
      callback.searchParams.set("state", incoming.searchParams.get("state"));
      return res.writeHead(302, { location: callback.href }).end();
    }
    const response = await worker.fetch(new Request(url + req.url, { headers: req.headers }), { ...fixture, STAGING_ORIGIN: url,
      GITHUB_CLIENT_ID: "fixture", GITHUB_CLIENT_SECRET: "fixture-only" });
    const headers = new Headers(response.headers);
    if (incoming.pathname === "/oauth/auth" && response.status === 302) {
      const authorize = new URL(headers.get("Location"));
      assert.equal(authorize.origin, "https://github.com");
      assert.equal(authorize.searchParams.get("redirect_uri"), url + "/oauth/callback");
      const simulated = new URL(url + "/fixture-github-authorize");
      simulated.hostname = "localhost";
      simulated.searchParams.set("state", authorize.searchParams.get("state"));
      headers.set("Location", simulated.href);
    }
    if (legacyCsp && incoming.pathname.startsWith("/admin")) {
      headers.set("Content-Security-Policy", headers.get("Content-Security-Policy")
        .replace("connect-src 'self' blob: ", "connect-src 'self' "));
    }
    headers.delete("Content-Encoding");
    headers.delete("Content-Length");
    res.writeHead(response.status, Object.fromEntries(headers));
    if (response.body) Readable.fromWeb(response.body).pipe(res);
    else res.end();
  } catch {
    res.writeHead(500).end();
  }
}).listen(0, "127.0.0.1");
await once(server, "listening");
const url = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
  const page = await browser.newPage({ viewport: { width: 390, height: 900 }, reducedMotion: "reduce" });
  const failures = [];
  const backupWarnings = [];
  page.on("pageerror", error => failures.push(error.message));
  page.on("console", message => {
    if (message.type() === "warning" && message.text().includes("persistLocalDraftBackup")) backupWarnings.push(true);
    if (message.type() === "error" && /content security policy|refused to/i.test(message.text())) failures.push(message.text());
  });
  const home = await page.goto(url + "/", { waitUntil: "domcontentloaded" });
  assert.match(home.headers()["content-security-policy"], /sha256-/);
  await page.getByTestId("mobile-menu-button").click();
  await page.getByTestId("mobile-menu").waitFor();
  await page.getByTestId("mobile-menu-close").click();
  await page.getByTestId("lang-en-button").click();
  await page.waitForFunction(() => document.documentElement.lang === "en");
  const logo = page.getByTestId("editorial-masthead").getByRole("img", { name: "The Room Garage" });
  await logo.evaluate(image => image.decode());
  const cover = await page.request.get(url + "/media/trofeo.webp");
  assert.equal(cover.status(), 200);
  assert.match(cover.headers()["content-type"], /^image\/webp/);
  const admin = await page.goto(url + "/admin", { waitUntil: "domcontentloaded" });
  assert.match(admin.headers()["content-security-policy"], /script-src 'self';/);
  await page.getByRole("button", { name: "Accedi con GitHub", exact: true }).waitFor();
  const context = page.context();
  const signIn = page.getByRole("button", { name: "Accedi con GitHub", exact: true });
  await signIn.click();
  await page.getByText(/Rif. GH_PKCE/).waitFor();

  githubReply = { access_token: "fixture-token", scope: "public_repo" };
  const repo = "/repos/Luigih91/TheRoomGarage";
  const base = "migration-independent-hosting";
  const slug = "fixture-bozza-csp";
  const imageName = "fixture-copertina-csp.png";
  const image = await readFile(new URL("../public/brand/icon-64.png", import.meta.url));
  const taxonomy = await readFile(new URL("../content/categories.json", import.meta.url));
  const writes = [];
  const violations = [];
  await page.exposeFunction("recordFixtureCspViolation", (directive, uri) => {
    violations.push({ directive, uri });
  });
  await page.evaluate(() => document.addEventListener("securitypolicyviolation", event => {
    window.recordFixtureCspViolation(event.effectiveDirective, event.blockedURI);
  }));
  await context.route("**/*", route => {
    const target = new URL(route.request().url());
    return [url, url.replace("127.0.0.1", "localhost")].includes(target.origin) ||
      target.protocol === "blob:" ? route.continue() : route.abort();
  });
  await context.route("https://api.github.com/**", async route => {
    const headers = { "access-control-allow-origin": url, "access-control-allow-headers": "*",
      "access-control-allow-methods": "GET, POST, PUT, OPTIONS" };
    const request = route.request();
    const method = request.method();
    const path = decodeURIComponent(new URL(request.url()).pathname);
    if (method === "OPTIONS") return route.fulfill({ status: 204, headers });
    assert.match(request.headers().authorization ?? "", /^(token|bearer) fixture-token$/i);
    const reply = (json, status = 200) => route.fulfill({ status, json, headers });
    if (method === "GET") {
      if (path === "/user") return reply({ login: "fixture", name: "Editor di test" });
      if (path === repo) return reply({ owner: { login: "Luigih91" }, permissions: { push: true } });
      if (path === repo + "/branches/" + base) return reply({ commit: { sha: "base-sha" } });
      if (path === `${repo}/git/trees/${base}:astro-site/content`) {
        return reply({ tree: [{ path: "categories.json", type: "blob", sha: "category-fixture" }] });
      }
      if (path === repo + "/git/blobs/category-fixture") return reply({ content: taxonomy.toString("base64") });
      if (path.startsWith(repo + "/git/trees/")) return reply({ tree: [] });
      if (path === repo + "/pulls") return reply([]);
      return reply({ message: "Not Found" }, 404);
    }
    const body = request.postDataJSON();
    writes.push({ method, path, body });
    if (method === "POST") {
      if (path === repo + "/git/blobs") return reply({ sha: `blob-${writes.length}` }, 201);
      if (path === repo + "/git/trees") return reply({ sha: "draft-tree" }, 201);
      if (path === repo + "/git/commits") return reply({ sha: "draft-commit" }, 201);
      if (path === repo + "/git/refs") return reply({ ref: body.ref }, 201);
      if (path === repo + "/pulls") return reply({ number: 1, labels: [] }, 201);
    }
    if (method === "PUT" && path === repo + "/issues/1/labels") return reply([]);
    return reply({ message: "Unexpected fixture write" }, 400);
  });
  await signIn.click();
  await page.getByText("＋ Articoli", { exact: true }).click();
  await page.locator("input[id^=slug-field]").fill(slug);
  for (const [lang, text] of [["it", "Bozza di collaudo"], ["en", "Test draft"]]) {
    const localized = page.locator(`:is(input,textarea)[id^=${lang}-field]`);
    for (let index = 0; index < 5; index++) await localized.nth(index).fill(text);
    await page.getByRole("button", { name: `Aggiungi ${lang}`, exact: true }).click();
  }
  await page.locator("textarea[id^=paragraph-field]").nth(0).fill("Paragrafo dimostrativo.");
  await page.locator("textarea[id^=paragraph-field]").nth(1).fill("Demonstration paragraph.");
  await page.locator("input[id^=published_at-field]").fill("2026-12-10T12:00");
  await page.locator("input[id^=read_time-field]").fill("1 min");
  await page.locator("input[id^=category-field]").click();
  await page.getByText("Formula 1", { exact: true }).click();
  await page.getByText("Scegli un'immagine", { exact: true }).click();
  await page.locator('input[type="file"]').setInputFiles({ name: imageName, mimeType: "image/png", buffer: image });
  await page.getByText(imageName, { exact: true }).waitFor();
  const legacyBackup = legacyCsp ? page.waitForEvent("console", {
    predicate: message => message.text().includes("persistLocalDraftBackup"),
  }) : null;
  await page.getByText("Prendi selezionato", { exact: true }).click();
  const save = page.getByRole("button", { name: "Salva", exact: true });

  if (legacyCsp) {
    await legacyBackup;
    await save.click();
    await page.waitForFunction(() => document.body.textContent.includes("Failed to fetch"));
    assert.ok(violations.some(event => event.directive === "connect-src" && event.uri === "blob"));
    assert.ok(backupWarnings.length > 0);
    assert.ok(writes.every(write => write.path === repo + "/git/blobs"));
    console.log("CSP precedente: connect-src blocca il backup e il salvataggio della bozza. Nessun ramo o PR creato.");
  } else {
    await page.waitForFunction(async expected => {
      const db = await new Promise((resolve, reject) => {
        const opening = indexedDB.open("localforage");
        opening.onsuccess = () => resolve(opening.result);
        opening.onerror = () => reject(opening.error);
      });
      try {
        if (!db.objectStoreNames.contains("keyvaluepairs")) return false;
        const values = await new Promise((resolve, reject) => {
          const reading = db.transaction("keyvaluepairs").objectStore("keyvaluepairs").getAll();
          reading.onsuccess = () => resolve(reading.result);
          reading.onerror = () => reject(reading.error);
        });
        return values.some(value => value?.raw?.includes("Bozza di collaudo") &&
          value?.mediaFiles?.some(file => file.name === expected.name && file.file instanceof Blob &&
            file.file.size === expected.size));
      } finally {
        db.close();
      }
    }, { name: imageName, size: image.length });
    const marked = page.waitForResponse(response => response.url().endsWith("/issues/1/labels") &&
      response.request().method() === "PUT" && response.ok());
    await save.click();
    await marked;
    const paths = writes.map(({ method, path }) => `${method} ${path.replace(repo, "")}`);
    assert.deepEqual(paths, [
      "POST /git/blobs", "POST /git/blobs", "POST /git/trees", "POST /git/commits",
      "POST /git/refs", "POST /pulls", "PUT /issues/1/labels",
    ]);
    const blobs = writes.slice(0, 2).map(write => Buffer.from(write.body.content, "base64"));
    assert.ok(blobs.some(blob => blob.equals(image)));
    const article = JSON.parse(blobs.find(blob => !blob.equals(image)).toString("utf8"));
    assert.equal(article.slug, slug);
    assert.equal(article.image_url, `/media/${imageName}`);
    assert.ok(!article.sources || article.sources.length === 0);
    assert.ok(writes[2].body.tree.some(file => file.path === `astro-site/content/articles/${slug}.json`));
    assert.ok(writes[2].body.tree.some(file => file.path === `astro-site/public/media/${imageName}`));
    assert.match(writes[4].body.ref, /^refs\/heads\/cms\//);
    assert.equal(writes[5].body.base, base);
    assert.ok(writes[5].body.head.endsWith(writes[4].body.ref.slice("refs/heads/".length)));
    assert.ok(writes[6].body.labels.some(label => label.endsWith("draft")));
    assert.deepEqual(violations, []);
    assert.deepEqual(backupWarnings, []);
    assert.deepEqual(failures, []);
    console.log("Decap: backup IndexedDB con immagine, bozza senza fonti e PR sul ramo di migrazione verificati con API GitHub simulate.");
  }
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
