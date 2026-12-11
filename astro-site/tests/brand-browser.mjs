import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const current = process.argv[2] ?? "http://127.0.0.1:4321";
const baseline = process.argv[3];
const captures = process.argv[4];
const routes = {
  home: "/",
  article: "/articolo/dentro-la-notte-di-suzuka",
  standings: "/categoria/f1",
  event: "/gran-premio/1",
  season: "/stagione-2026",
};
if (captures) await mkdir(captures, { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
async function open(page, origin, path) {
  assert.equal((await page.goto(origin + path, { waitUntil: "load" })).status(), 200);
  await page.waitForFunction(() => !document.querySelector("astro-island[ssr]"));
  await page.evaluate(() => document.fonts.ready);
}
async function checkLogo(img) {
  assert.equal(await img.getAttribute("src"), "/brand/lockup.webp");
  assert.equal(await img.getAttribute("alt"), "The Room Garage");
  await img.evaluate(image => image.decode());
  assert.equal(await img.evaluate(image => image.naturalWidth), 566);
}
async function checkOverflow(page, label) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label);
}
async function capture(page, element, version, name) {
  const width = page.viewportSize().width;
  if (!captures || ![390, 1440].includes(width)) return;
  const settings = { animations: "disabled" };
  if (element) {
    await element.screenshot({ ...settings, path: `${captures}/${version}-${width}-${name}-detail.png` });
  } else {
    await page.screenshot({ ...settings, path: `${captures}/${version}-${width}-${name}.png` });
  }
}
async function captureFooter(page, version) {
  const footer = page.getByTestId("editorial-footer");
  await footer.evaluate(element => {
    const header = document.querySelector('[data-testid="editorial-masthead"]');
    scrollBy(0, element.getBoundingClientRect().top - header.offsetHeight + 20);
  });
  await capture(page, null, version, "footer");
}
try {
  for (const width of [320, 375, 390, 430, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: width === 320 ? 568 : 900 }, reducedMotion: "reduce" });
    for (const [name, path] of Object.entries(routes)) {
      await open(page, current, path);
      await checkOverflow(page, `${width} ${path}`);
      await checkLogo(page.getByTestId("editorial-masthead").getByRole("img", { name: "The Room Garage" }));
      await capture(page, null, "after", name);
      if (name === "article") await page.getByTestId("article-title").scrollIntoViewIfNeeded();
      if (name === "standings") {
        const table = page.getByTestId("standings-table-f1-0");
        await table.waitFor();
        await capture(page, table.locator("ol > li").first(), "after", "standings-row");
        await page.getByTestId("sport-season-select").selectOption("2027");
        await page.getByTestId("champ-event-link-f1-0").getByText(/Bahrain/i).waitFor();
        await checkOverflow(page, `${width} 2027`);
      }
      if (name === "event") {
        await page.getByTestId("gp-session-tab-Q").click();
        await capture(page, page.getByTestId("gp-session-table-Q").locator("ol > li").first(), "after", "event-row");
        await checkOverflow(page, `${width} qualifica`);
      }
    }
    await open(page, current, "/");
    await page.getByTestId("lang-en-button").click();
    await page.waitForFunction(() => document.documentElement.lang === "en");
    await checkOverflow(page, `${width} home EN`);
    await page.getByTestId("lang-it-button").click();
    if (width < 1280) {
      await page.getByTestId("mobile-menu-button").click();
      const menu = page.getByTestId("mobile-menu");
      await checkLogo(menu.getByRole("img", { name: "The Room Garage" }));
      await menu.getByTestId("mobile-nav-chi-siamo").scrollIntoViewIfNeeded();
      await capture(page, null, "after", "menu");
      await page.getByTestId("mobile-menu-close").click();
      await menu.waitFor({ state: "hidden" });
    }
    const footer = page.getByTestId("editorial-footer").getByTestId("brand-logo");
    await checkLogo(footer.getByRole("img", { name: "The Room Garage" }));
    await captureFooter(page, "after");
    console.log(`${width}px: marchio, navigazione IT/EN, calendario, classifiche, evento e overflow OK`);
    await page.close();
  }
  if (baseline && captures) {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      for (const [name, path] of Object.entries(routes)) {
        await open(page, baseline, path);
        await capture(page, null, "before", name);
        if (name === "standings") {
          await capture(page, page.getByTestId("standings-table-f1-0").locator("ol > li").first(), "before", "standings-row");
        }
        if (name === "event") {
          await page.getByTestId("gp-session-tab-Q").click();
          await capture(page, page.getByTestId("gp-session-table-Q").locator("ol > li").first(), "before", "event-row");
        }
      }
      await open(page, baseline, "/");
      if (width < 1280) {
        await page.getByTestId("mobile-menu-button").click();
        await page.getByTestId("mobile-nav-chi-siamo").scrollIntoViewIfNeeded();
        await capture(page, null, "before", "menu");
        await page.getByTestId("mobile-menu-close").click();
        await page.getByTestId("mobile-menu").waitFor({ state: "hidden" });
      }
      await captureFooter(page, "before");
      await page.close();
    }
  }
} finally {
  await browser.close();
}
