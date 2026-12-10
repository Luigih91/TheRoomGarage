import assert from "node:assert/strict";
import { readFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

const inventory = JSON.parse(await readFile(new URL("./inventory.json", import.meta.url)));
const [mode, base, output, reference] = process.argv.slice(2);
assert(["capture", "compare"].includes(mode) && base && output && (mode !== "compare" || reference),
  "Uso: node compare.mjs capture URL OUT | compare URL OUT BASELINE/observed.json");
const root = new URL(base);
assert(["http:", "https:"].includes(root.protocol));
assert(!root.username && !root.password, "Usare URL privi di credenziali");
await mkdir(output, { recursive: false });
const browser = await chromium.launch();
const observed = {};
try {
  for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport, locale: "it-IT", timezoneId: "Europe/Rome",
      reducedMotion: "reduce" });
    // Isola i test da servizi di modifica e telemetria di Emergent.
    await page.route(/https:\/\/(?:assets|ap)\.emergent\.sh\//, route => route.abort());
    for (const [index, path] of inventory.routes.entries()) {
      const response = await page.goto(new URL(path, root).href, { waitUntil: "domcontentloaded" });
      await page.locator("main, [role=main]").first().waitFor({ timeout: 10000 });
      const article = inventory.seed.articles.find(item => path === "/articolo/" + item.slug);
      if (article) {
        const normalize = value => value.replace(/\s+/g, " ").trim();
        await page.waitForFunction(title => document.querySelector("main")?.innerText
          .replace(/\s+/g, " ").includes(title), normalize(article.title.it));
      }
      await page.evaluate(() => document.fonts.ready);
      const key = `${viewport.width}-${String(index).padStart(2, "0")}`;
      const info = await page.evaluate(() => ({
        title: document.title,
        canonical: document.querySelector("link[rel=canonical]")?.getAttribute("href") ?? null,
        headings: [...document.querySelectorAll("main h1, main h2")].map(node =>
          node.innerText.replace(/\s+/g, " ").trim()).filter(Boolean),
      }));
      assert.equal(response.status(), 200, path);
      observed[key] = { path, ...info };
      await page.screenshot({ path: join(output, key + ".png"), animations: "disabled" });
    }
    await page.close();
  }
} finally {
  await browser.close();
}
for (const path of inventory.feeds) {
  const response = await fetch(new URL(path, root));
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get("content-type") ?? "", /xml/);
  const xml = await response.text();
  assert.match(xml, /<rss\b/);
  assert.match(xml, /<\/rss>/);
  observed[path] = { items: (xml.match(/<item(?:\s|>)/g) ?? []).length };
}
const { writeFile } = await import("node:fs/promises");
await writeFile(join(output, "observed.json"), JSON.stringify(observed, null, 2) + "\n");
if (mode === "compare") {
  assert.deepEqual(observed, JSON.parse(await readFile(reference)), "Differenze di contenuto o metadata");
}
