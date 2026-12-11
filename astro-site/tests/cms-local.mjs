import assert from "node:assert/strict";
import { readFile, realpath } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "playwright";

const [sandboxPath, adminURL = "http://localhost:4342/admin"] = process.argv.slice(2);
assert.ok(sandboxPath, "Indicare la copia temporanea su cui opera decap-server");
assert.ok(["localhost", "127.0.0.1"].includes(new URL(adminURL).hostname));
const sandbox = await realpath(sandboxPath);
assert.notEqual(sandbox, await realpath(resolve("..")), "Usare una copia isolata");
const articleDirectory = resolve(sandbox, "astro-site/content/articles");
const source = resolve(articleDirectory, "dentro-la-notte-di-suzuka.json");
const draft = resolve(articleDirectory, "bozza-collaudo-locale.json");
const title = "Titolo SEO con salvataggio locale";
const read = async file => JSON.parse(await readFile(file, "utf8"));
const waitForFile = async (file, matches) => {
  for (let attempt = 0; attempt < 30; attempt++) {
    const record = await read(file).catch(error => {
      if (error.code === "ENOENT") return null;
      throw error;
    });
    if (record && matches(record)) return record;
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  throw new Error(`Salvataggio locale incompleto: ${file}`);
};

const original = await read(source);
assert.notEqual(original.seo.title_it, title, "Preparare una copia pulita prima del collaudo");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE || undefined });
try {
  const page = await browser.newPage();
  const external = [];
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.protocol.startsWith("http") && !["localhost", "127.0.0.1"].includes(url.hostname)) {
      external.push(url.origin);
      return route.abort();
    }
    return route.continue();
  });
  await page.goto(adminURL);
  await page.getByRole("button", { name: "Accedi", exact: true }).click();
  await page.getByText("dentro-la-notte-di-suzuka", { exact: true }).click();
  await page.frameLocator("iframe").getByRole("heading", { name: original.title.en, exact: true }).waitFor();
  await page.locator("input[id^=title_it-field]").fill(title);
  await page.getByRole("button", { name: "Pubblica", exact: true }).click();
  await page.getByText("Pubblica ora", { exact: true }).click();
  const saved = await waitForFile(source, a => a.seo.title_it === title);
  for (const [key, value] of Object.entries(original)) {
    assert.deepEqual(saved[key], key === "seo" ? { ...value, title_it: title } : value, key);
  }
  await page.goto(adminURL);
  await page.getByText("＋ Articoli", { exact: true }).click();
  await page.locator("input[id^=slug-field]").fill("bozza-collaudo-locale");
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
  const image = await readFile(resolve(sandbox, "astro-site/public/brand/icon-64.png"));
  await page.locator('input[type="file"]').setInputFiles({
    name: "fixture-copertina-collaudo.png", mimeType: "image/png", buffer: image,
  });
  const uploaded = page.getByText("fixture-copertina-collaudo.png", { exact: true });
  await uploaded.waitFor();
  await page.getByText("Prendi selezionato", { exact: true }).click();
  await page.getByRole("button", { name: "Pubblica", exact: true }).click();
  await page.getByText("Pubblica ora", { exact: true }).click();
  const created = await waitForFile(draft, a => a.editorial_status === "published");
  assert.equal(created.image_url, "/media/fixture-copertina-collaudo.png");
  assert.deepEqual(await readFile(resolve(sandbox, "astro-site/public" + created.image_url)), image);
  await page.goto(adminURL);
  await page.getByRole("button", { name: /account/i }).click();
  await page.getByText("Esci", { exact: true }).click();
  await page.getByRole("button", { name: "Accedi", exact: true }).waitFor();
  await page.reload();
  await page.getByRole("button", { name: "Accedi", exact: true }).waitFor();
  assert.deepEqual(external, [], "Il collaudo CMS non deve contattare servizi esterni");
  console.log("CMS proxy locale: anteprima bilingue, salvataggio integrale, nuova bozza, caricamento immagine e logout OK");
} finally {
  await browser.close();
}
