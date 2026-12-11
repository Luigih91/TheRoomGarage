import http from "node:http";
import assert from "node:assert/strict";
import { once } from "node:events";
import { Readable } from "node:stream";
import { chromium } from "playwright";
import { createWorker } from "../staging/worker.js";

const preview = new URL(process.argv[2] ?? "http://127.0.0.1:4360");
assert.equal(preview.hostname, "127.0.0.1", "Il test usa una build locale");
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
  page.on("pageerror", error => failures.push(error.message));
  page.on("console", message => {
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
  let apiCalled;
  const api = new Promise(resolve => { apiCalled = resolve; });
  await context.route("https://api.github.com/**", route => {
    const headers = { "access-control-allow-origin": url, "access-control-allow-headers": "*" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    apiCalled(route.request().headers().authorization);
    return route.fulfill({ status: 200, json: { login: "fixture", name: "Editor di test", permissions: { push: true } }, headers });
  });
  await signIn.click();
  const authorization = await Promise.race([api, page.waitForTimeout(10000).then(() => null)]);
  assert.match(authorization ?? "", /^(token|bearer) fixture-token$/i);
  assert.deepEqual(failures, []);
  console.log("CSP browser: idratazione, menu, lingua, copertina e login Decap locale visibili. Decap mostra il codice di errore e usa il token dopo il postMessage di successo. Access e risposte GitHub simulati.");
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
