import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { checkRegistryInventory, readDeletedArticles } from "./deleted-articles.mjs";
import { scanEditorialArtifacts } from "./editorial-artifact-scan.mjs";

export async function checkPublishingOutput(directory = new URL("../", import.meta.url)) {
  const read = path => readFile(new URL(path, directory), "utf8");
  const names = await readdir(new URL("content/articles/", directory));
  const articles = await Promise.all(names.filter(name => name.endsWith(".json"))
    .map(async name => JSON.parse(await read(`content/articles/${name}`))));
  const paths = await readdir(new URL("dist/articolo/", directory));
  const sitemap = await read("dist/sitemap.xml");
  const feed = await read("dist/api/rss.xml");
  const sectionFeeds = await Promise.all(["f1", "motorsport", "automotive"].map(name => read(`dist/api/rss/${name}.xml`)));
  const visible = articles.filter(article => ["demo", "published"].includes(article.editorial_status)).map(article => article.slug);
  assert.deepEqual(paths.sort(), visible.sort(), "I percorsi articolo della build devono coincidere con l’inventario visibile");
  const slugs = new Set(articles.map(article => article.slug));
  const history = await readDeletedArticles(directory);
  checkRegistryInventory(history, slugs);
  const known = new Set([...slugs, ...history.keys()]);
  await scanEditorialArtifacts(new URL("dist/", directory), known, new Set(visible));
  for (const article of articles) {
    const published = article.editorial_status === "published";
    const permalink = `/articolo/${article.slug}<`;
    assert.equal(sitemap.includes(permalink), published, `Sitemap: ${article.slug}`);
    if (!published) assert.ok(![feed, ...sectionFeeds].some(xml => xml.includes(permalink)), `RSS: ${article.slug}`);
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await checkPublishingOutput();
  console.log("Visibilità di articoli, sitemap e feed verificata");
}
