import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { validateContent } from "../scripts/check-content.mjs";
import { checkPublishingOutput } from "../scripts/check-publishing-output.mjs";

const scratch = await mkdtemp(join(tmpdir(), "trg-editorial-"));
const site = join(scratch, "astro-site");
const directory = pathToFileURL(site + "/");
const source = resolve(".");
const read = file => readFile(join(site, file), "utf8");
const slug = "fixture-fase11-editoriale";
const path = `content/articles/${slug}.json`;
const route = `articolo/${slug}`;
const build = async () => {
  await validateContent(directory);
  execFileSync(process.execPath, ["scripts/astro-cli.mjs", "build"], { cwd: site, stdio: "pipe" });
  await checkPublishingOutput(directory);
};
const verify = async ({ visible, title }) => {
  for (const file of ["index.html", "categoria/f1/index.html", "sitemap.xml", "api/rss.xml", "api/rss/f1.xml"]) {
    const html = await read("dist/" + file);
    assert.equal(html.includes(route), visible, file);
    if (visible && !file.endsWith("sitemap.xml")) assert.ok(html.includes(title), file);
  }
  if (visible) {
    const html = await read(`dist/${route}/index.html`);
    assert.ok(html.includes(title));
    const assets = await readdir(join(site, "dist/_astro"));
    let bilingual = false;
    for (const asset of assets.filter(name => name.endsWith(".js"))) {
      if ((await read(`dist/_astro/${asset}`)).includes("Fixture English title")) {
        bilingual = true;
        break;
      }
    }
    assert.ok(bilingual, "La traduzione inglese è disponibile nel bundle del selettore lingua");
    assert.ok(html.includes("/media/fixture-fase11.webp"));
  } else {
    await assert.rejects(read(`dist/${route}/index.html`), { code: "ENOENT" });
  }
};

try {
  await cp(source, site, { recursive: true, filter: path =>
    !["node_modules", "dist", ".astro", ".wrangler"].some(name => path === join(source, name)) });
  await symlink(join(source, "node_modules"), join(site, "node_modules"), "junction");
  await mkdir(join(scratch, "migration"));
  await cp(resolve("../migration/inventory.json"), join(scratch, "migration/inventory.json"));
  const demoPath = "content/articles/dentro-la-notte-di-suzuka.json";
  const demo = await read(demoPath);
  const base = JSON.parse(demo);
  const title = "Fixture editoriale italiana";
  const fixture = { ...base, slug, title: { it: title, en: "Fixture English title" },
    seo: undefined, featured: false, image_url: "/media/fixture-fase11.webp",
    published_at: "2026-12-10T12:00:00+01:00" };
  await cp(join(site, "public" + base.image_url), join(site, "public" + fixture.image_url));
  const save = (status, data = fixture) => writeFile(join(site, path),
    JSON.stringify({ ...data, editorial_status: status }));
  await writeFile(join(site, demoPath), JSON.stringify({ ...base, editorial_status: "published" }));
  await assert.rejects(validateContent(directory), /DEMO protetto/);
  await rm(join(site, demoPath));
  await assert.rejects(validateContent(directory), /DEMO mancante/);
  await writeFile(join(site, demoPath), demo);
  await save("draft");
  await build();
  await verify({ visible: false });
  await save("review");
  await build();
  await verify({ visible: false });
  await save("published");
  await build();
  await verify({ visible: true, title });
  const updated = { ...fixture, title: { ...fixture.title, it: "Fixture italiana aggiornata" } };
  await save("published", updated);
  await build();
  await verify({ visible: true, title: updated.title.it });
  await save("withdrawn", updated);
  await build();
  await verify({ visible: false });
  const staleChunk = join(site, "dist/_astro/fixture-stale.mjs");
  await writeFile(staleChunk, "export default `" + slug + "`;");
  await assert.rejects(checkPublishingOutput(directory), /fixture-stale\.mjs.*fixture-fase11-editoriale/);
  await rm(staleChunk);
  await rm(join(site, path));
  await build();
  await verify({ visible: false });
  assert.equal(await read(demoPath), demo);
  console.log("Lifecycle isolato: bozza, revisione, pubblicazione, aggiornamento, ritiro, eliminazione e protezione DEMO.");
} finally {
  await rm(scratch, { recursive: true, force: true });
}
