import { readFile, readdir, stat } from "node:fs/promises";
import assert from "node:assert/strict";
import { test } from "node:test";

const archive = JSON.parse(await readFile("../migration/inventory.json", "utf8"));
const read = path => readFile(`dist/${path}`, "utf8");
const escape = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");

test("53 permalink generati in HTML, ciascuno con canonical e noindex", async () => {
  assert.equal(archive.routes.length, 53);
  for (const route of archive.routes) {
    const html = await read(route === "/" ? "index.html" : `${route.slice(1)}/index.html`);
    assert.ok(html.includes(`<link rel="canonical" href="https://theroomgarage.it${route}"`), route);
    assert.ok(html.includes('name="robots" content="noindex, nofollow"'), route);
    assert.ok(html.includes("<main"), route);
    assert.doesNotMatch(html, /assets\.emergent|ap\.emergent|posthog|images\.unsplash\.com/);
  }
  assert.ok((await read("404.html")).includes("Pagina non trovata"));
});

test("14 articoli bilingui con archivio, copertina locale e avviso DEMO", async () => {
  const files = await readdir("content/articles");
  assert.ok(files.length >= archive.seed.articles.length);
  assert.equal(archive.fallback.articles.length, 12);
  for (const source of archive.seed.articles) {
    const article = JSON.parse(await readFile(`content/articles/${source.slug}.json`, "utf8"));
    for (const lang of ["it", "en"]) {
      assert.ok(article.title[lang] && article.excerpt[lang] && article.image_alt[lang]);
      assert.ok(article.body[lang].length >= 3);
    }
    const html = await read(`articolo/${source.slug}/index.html`);
    assert.ok(html.includes(escape(article.title.it)));
    assert.ok(html.includes("Illustrazione generata con IA"));
    assert.ok(html.includes("In revisione editoriale"));
    assert.ok((await stat(`dist${article.image_url}`)).size > 0);
    if (source.slug === "dentro-la-notte-di-suzuka") {
      assert.doesNotMatch(JSON.stringify(article), /60%|preferisce restare anonimo|wishes to remain anonymous/i);
    }
  }
});

test("cinque feed RSS, sitemap e robots", async () => {
  for (const path of archive.feeds) {
    const xml = await read(path.slice(1));
    assert.match(xml, /<rss version="2\.0"/);
    assert.match(xml, /<\/rss>$/);
    for (const { slug } of archive.seed.articles) assert.ok(!xml.includes(`/articolo/${slug}<`));
  }
  const sitemap = await read("sitemap.xml");
  assert.ok((sitemap.match(/<loc>/g) ?? []).length > archive.routes.length);
  assert.ok(sitemap.includes("/stagione-2027"));
  for (const { slug } of archive.seed.articles) assert.ok(!sitemap.includes(`/articolo/${slug}<`));
  assert.match(await read("robots.txt"), /Disallow: \//);
});

test("marchio ufficiale, favicon e metadati social della build", async () => {
  const master = await readFile("public/logo-official.webp");
  assert.deepEqual(await readFile("dist/brand/logo-official.webp"), master);
  for (const size of [32, 64, 180]) {
    const png = await readFile(`dist/brand/icon-${size}.png`);
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
  const home = await read("index.html");
  assert.match(home, /property="og:image" content="https:\/\/theroomgarage.it\/brand\/social.webp"/);
  assert.match(home, /name="twitter:image" content="https:\/\/theroomgarage.it\/brand\/social.webp"/);
  assert.match(home, /href="\/brand\/icon-32.png"/);
  assert.ok(home.includes('/brand/lockup.webp'));
  assert.ok(!home.includes('/favicon.svg'));
  const article = JSON.parse(await readFile("content/articles/dentro-la-notte-di-suzuka.json", "utf8"));
  const html = await read(`articolo/${article.slug}/index.html`);
  assert.ok(html.includes(`property="og:image" content="https://theroomgarage.it${article.image_url}"`));
});
