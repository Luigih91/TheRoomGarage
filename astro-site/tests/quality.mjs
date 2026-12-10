import assert from "node:assert/strict";
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const current = process.argv[2] ?? "http://127.0.0.1:4321";
const baseline = process.argv[3];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
const routes = ["/", "/articolo/dentro-la-notte-di-suzuka", "/podcast", "/gran-premio/1"];

async function scripts(page) {
  return page.evaluate(() => performance.getEntriesByType("resource")
    .filter(resource => new URL(resource.name).pathname.endsWith(".js"))
    .reduce((sum, resource) => sum + resource.encodedBodySize, 0));
}

try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    for (const path of routes) {
      await page.goto(current + path, { waitUntil: "networkidle" });
      await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
      if (path === "/") {
        await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('[data-testid="hero-kicker"]')).opacity) > 0.99);
      }
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      assert.deepEqual(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })), [], `${width} ${path}`);
      console.log(`axe ${width} ${path}: 0 violazioni automatiche`);
    }
    await context.close();
  }
  for (const origin of [current, baseline].filter(Boolean)) {
    for (const path of [...routes, "/note-legali", "/pagina-inesistente"]) {
      const context = await browser.newContext({ reducedMotion: "reduce" });
      const page = await context.newPage();
      await page.goto(origin + path, { waitUntil: "networkidle" });
      console.log(`JS HTTP ${origin} ${path}: ${await scripts(page)} byte`);
      await context.close();
    }
  }
} finally {
  await browser.close();
}
