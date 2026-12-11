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
const worker = createWorker({ authenticate: async () => ({ sub: "fixture" }) });
const server = http.createServer(async (req, res) => {
  try {
    const response = await worker.fetch(new Request("https://fixture.invalid" + req.url), fixture);
    const headers = new Headers(response.headers);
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
  assert.deepEqual(failures, []);
  console.log("CSP browser: idratazione, menu, lingua, copertina e login Decap locale visibili. Identità Access simulata.");
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise(resolve => server.close(resolve));
}
