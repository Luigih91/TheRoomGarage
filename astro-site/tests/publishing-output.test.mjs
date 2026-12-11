import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve, join, dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { test } from "node:test";
import { registryKind } from "../scripts/deleted-articles.mjs";
import { checkPublishingOutput } from "../scripts/check-publishing-output.mjs";

const hidden = "fixture-hidden-entry";
const deleted = "fixture-deleted-entry";
const live = "fixture-published-entry";
const demo = "fixture-demo-entry";
const url = slug => `https://theroomgarage.it/articolo/${slug}`;
const feed = slug => `<rss><channel>${slug ? `<item><link>${url(slug)}</link></item>` : ""}</channel></rss>`;

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), "trg-output-"));
  t.after(() => rm(root, { force: true, recursive: true }));
  const directory = pathToFileURL(root + "/");
  const write = async (path, value) => {
    const file = join(root, path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, value);
  };
  await write("editorial/deleted-articles.json", JSON.stringify({ kind: registryKind, version: 1, events: [] }));
  for (const [slug, status] of [[live, "published"], [demo, "demo"], [hidden, "withdrawn"]]) {
    await write(`content/articles/${slug}.json`, JSON.stringify({ slug, editorial_status: status }));
  }
  for (const slug of [live, demo]) await write(`dist/articolo/${slug}/index.html`, `<link href="${url(slug)}">`);
  await write("dist/sitemap.xml", `<urlset><url><loc>${url(live)}</loc></url></urlset>`);
  await write("dist/api/rss.xml", feed(live));
  for (const section of ["f1", "motorsport", "automotive"]) {
    await write(`dist/api/rss/${section}.xml`, feed(section === "f1" ? live : undefined));
  }
  await write("dist/index.html", `<a href="/articolo/${live}">Articolo</a><a href="/articolo/${demo}">Demo</a>`);
  await write("dist/_astro/app.js", `export default ["${live}", "${demo}"]`);
  return { root, directory, write };
}

test("accetta pubblicati e DEMO e ignora testo, slug e link esterni non correlati", async t => {
  const { directory, write } = await fixture(t);
  await write("dist/chunk.mjs", `export default ["${hidden}-extra", "prefix-${hidden}", "${hidden}" + "-extra", "https://example.net/articolo/${deleted}"]`);
  await write("dist/alt.html", `<p>Nota che menziona ${hidden} senza riferire un articolo.</p>`);
  await checkPublishingOutput(directory);
});

test("rifiuta slug ritirati nei chunk, indipendentemente da delimitatore e serializzazione", async t => {
  const { directory, write } = await fixture(t);
  const variants = [
    `"${hidden}"`, `'${hidden}'`, "`" + hidden + "`",
    String.raw`"fixture\x2dhidden\u002dentry"`,
    String.raw`"fixture\u{2d}hidden-entry"`,
    '"fixture-%68idden-entry"',
    '"fixture-" + "hidden-entry"',
    '`fixture-${"hidden"}-entry`',
  ];
  for (const value of variants) {
    await write("dist/nested/assets/chunk.mjs", `export const record = ${value};`);
    await assert.rejects(checkPublishingOutput(directory), /chunk\.mjs.*fixture-hidden-entry/, value);
  }
});

test("rifiuta contaminazioni negli artefatti testuali e riferimenti a record cancellati", async t => {
  const { root, directory, write } = await fixture(t);
  const artifacts = [
    ["dist/extra.html", '<span data-entry="&quot;fixture&#45;hidden-entry&quot;">'],
    ["dist/extra.html", '<script type="module">const s = "fixture-" + "hidden-entry";</script>'],
    ["dist/extra.html", `<script type="application/ld+json">{"slug":"${deleted}","editorial_status":"published"}</script>`],
    ["dist/data/extra.json", String.raw`{"article":"fixture\u002dhidden-entry"}`],
    ["dist/data/extra.json", `{"slug":"${deleted}","editorial_status":"published"}`],
    ["dist/api/feed.atom", `<entry><link href="/articolo/fixture%2Ddeleted-entry"/></entry>`],
    ["dist/js/chunk.cjs", `exports.data = { slug: "${deleted}", editorial_status: "published" };`],
    ["dist/js/chunk.js.gz", gzipSync(`const slug = '${hidden}';`)],
    ["dist/js/chunk.js.map", JSON.stringify({ sourcesContent: [`const slug = "${hidden}";`] })],
  ];
  for (const [path, content] of artifacts) {
    await write(path, content);
    await assert.rejects(checkPublishingOutput(directory), /Artefatto editoriale non autorizzato/, path);
    await rm(join(root, path));
  }
  await checkPublishingOutput(directory);
});

test("lo stesso comando di Actions termina con codice 1 su una build contaminata", async t => {
  const { root, write } = await fixture(t);
  await mkdir(join(root, "scripts"));
  for (const file of ["check-publishing-output.mjs", "editorial-artifact-scan.mjs", "deleted-articles.mjs"]) {
    await cp(resolve("scripts", file), join(root, "scripts", file));
  }
  await symlink(resolve("node_modules"), join(root, "node_modules"), "junction");
  const run = () => spawnSync(process.execPath, ["scripts/check-publishing-output.mjs"], { cwd: root, encoding: "utf8" });
  assert.equal(run().status, 0);
  await write("dist/other/widget.js", "export default `" + hidden + "`;");
  const blocked = run();
  assert.equal(blocked.status, 1, blocked.stderr);
  assert.match(blocked.stderr, /Artefatto editoriale non autorizzato/);
});

test("riconosce lo slug storico in un chunk e ammette l’articolo ripristinato", async t => {
  const { root, directory, write } = await fixture(t);
  const event = { id: `article:${deleted}`, slug: deleted, operation: "delete",
    at: "2026-09-11T12:00:00.000Z", sourceCommit: "a".repeat(40), blob: "b".repeat(40) };
  const ledger = (...events) => write("editorial/deleted-articles.json", JSON.stringify({ kind: registryKind, version: 1, events }));
  await ledger(event);
  const chunk = "dist/_astro/old.js";
  await write(chunk, "export default `" + deleted + "`;");
  await assert.rejects(checkPublishingOutput(directory), /old\.js.*fixture-deleted-entry/);
  await rm(join(root, chunk));
  await write("dist/copied/deleted-articles.json", JSON.stringify({ kind: registryKind, version: 1, events: [event] }));
  await assert.rejects(checkPublishingOutput(directory), /Registro eliminazioni presente nella build/);
  await rm(join(root, "dist/copied/deleted-articles.json"));
  await write("dist/copied/registry.js", `export default {kind: "${registryKind}"};`);
  await assert.rejects(checkPublishingOutput(directory), /Registro eliminazioni presente nella build/);
  await rm(join(root, "dist/copied/registry.js"));
  await ledger(event, { ...event, operation: "restore" });
  await write(`content/articles/${deleted}.json`, JSON.stringify({ slug: deleted, editorial_status: "published" }));
  await write(`dist/articolo/${deleted}/index.html`, `<link href="${url(deleted)}">`);
  await write("dist/sitemap.xml", `<urlset><loc>${url(live)}</loc><loc>${url(deleted)}</loc></urlset>`);
  await write(chunk, "export default `" + deleted + "`;");
  await checkPublishingOutput(directory);
});
