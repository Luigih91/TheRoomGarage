import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";

const root = new URL(process.argv[2] || "http://127.0.0.1:4321");
const inventory = JSON.parse(await readFile(new URL("../../migration/inventory.json", import.meta.url)));
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    const errors = [];
    const external = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
    page.on("request", request => {
      if (request.url().startsWith("http") && new URL(request.url()).origin !== root.origin) external.push(request.url());
    });
    for (const route of inventory.routes) {
      const response = await page.goto(new URL(route, root).href, { waitUntil: "load" });
      assert.equal(response.status(), 200, route);
      await page.locator("main").first().waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Overflow: ${width} ${route}`);
    }

    await page.goto(new URL("/", root).href);
    if (width < 700) {
      await page.getByTestId("mobile-menu-button").click();
      await page.getByTestId("mobile-menu").waitFor();
      await page.getByTestId("mobile-menu-close").click();
      await page.getByTestId("mobile-menu").waitFor({ state: "hidden" });
    }
    await page.getByTestId("lang-en-button").click();
    await page.waitForFunction(() => document.documentElement.lang === "en");
    const featureLink = page.getByTestId("hero-read-cta");
    await featureLink.click();
    await page.getByTestId("editorial-status").getByText("DEMO · Under editorial review").waitFor();
    assert.equal(await page.locator("html").getAttribute("lang"), "en");
    await page.getByTestId("lang-it-button").click();
    await page.waitForFunction(() => document.documentElement.lang === "it");
    const suzuka = new URL("/articolo/dentro-la-notte-di-suzuka", root).href;
    await page.goto(suzuka);
    const articleTitle = await page.getByTestId("article-title").textContent();
    await page.getByTestId("lang-en-button").click();
    await page.getByTestId("article-title").getByText(/Inside the Suzuka Night/i).waitFor();
    await page.getByTestId("footer-legal-link").getByText(/Legal notes/i).waitFor();
    assert.equal(page.url(), suzuka);
    await page.getByTestId("lang-it-button").click();
    assert.equal((await page.getByTestId("article-title").textContent()).trim(), articleTitle.trim());
    assert.equal(page.url(), suzuka);

    for (const [path, active] of [["/categoria/rally", "rally"], ["/articolo/64-gradi-di-piega", "motogp"]]) {
      await page.goto(new URL(path, root).href);
      if (width < 700) await page.getByTestId("mobile-menu-button").click();
      const prefix = width < 700 ? "mobile-nav-" : "nav-";
      assert.equal(await page.getByTestId(prefix + active).getAttribute("aria-current"), "true");
      assert.equal(await page.getByTestId(prefix + "f1").getAttribute("aria-current"), null);
      await page.locator(`[data-testid^="${prefix}"][aria-current="true"]`).waitFor();
      assert.equal(await page.locator(`[data-testid^="${prefix}"][aria-current="true"]`).count(), 1);
    }
    await page.goto(new URL("/categoria/f1", root).href);
    await page.getByTestId("sport-season-select").selectOption("2027");
    await page.getByTestId("champ-event-link-f1-0").getByText(/Bahrain/i).waitFor();
    await page.getByTestId("lang-en-button").click();
    await page.getByTestId("champ-standings-empty-f1").getByText(/Verified data unavailable/i).waitFor();
    assert.equal(page.url(), new URL("/categoria/f1", root).href);
    await page.getByTestId("lang-it-button").click();

    const result = await page.goto(new URL("/gran-premio/1", root).href);
    assert.equal(result.status(), 200);
    await page.getByTestId("gp-session-tab-Q").click();
    await page.getByTestId("gp-session-table-Q").waitFor();
    await page.goto(new URL("/", root).href);
    const video = page.getByTestId("video-card-onboard-silverstone-telemetria");
    await video.click();
    await page.getByTestId("video-lightbox").waitFor();
    await page.getByTestId("video-lightbox-close").click();
    await page.getByTestId("video-lightbox").waitFor({ state: "hidden" });
    assert.deepEqual(external, [], "Richieste di rete esterne inattese");
    assert.deepEqual(errors, [], "Errori browser");
    await page.close();
    console.log(`Viewport ${width}: ${inventory.routes.length} route e interazioni OK`);
  }

  const animated = await browser.newPage({ reducedMotion: "no-preference" });
  await animated.goto(new URL("/", root).href);
  await animated.waitForFunction(() => {
    const hero = document.querySelector('[data-testid="hero-kicker"]');
    return hero && Number(getComputedStyle(hero).opacity) > 0.99;
  });
  assert.equal(await animated.evaluate(() => Boolean(window.__lenis)), true);
  await animated.emulateMedia({ reducedMotion: "reduce" });
  await animated.reload();
  await animated.getByTestId("hero-title").waitFor();
  assert.equal(await animated.evaluate(() => Boolean(window.__lenis)), false);
  assert.equal((await animated.goto(new URL("/articolo/pagina-inesistente", root).href)).status(), 404);
  await animated.close();
  for (const feed of inventory.feeds) {
    const response = await fetch(new URL(feed, root));
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /xml/);
  }
  console.log("Animazioni, reduced motion, HTTP 404 e cinque feed HTTP OK");
} finally {
  await browser.close();
}
