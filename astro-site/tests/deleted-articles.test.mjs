import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { checkDeletionTransitions } from "../scripts/check-deletion-transitions.mjs";
import { parseRegistry, registryKind } from "../scripts/deleted-articles.mjs";

const slug = "fixture-deletion-history";
const path = `astro-site/content/articles/${slug}.json`;
const ledger = "astro-site/editorial/deleted-articles.json";
const at = "2026-09-11T12:00:00.000Z";
const data = { slug, editorial_status: "published" };

async function repository(t, withLedger = true) {
  const root = await mkdtemp(join(tmpdir(), "trg-deletions-"));
  t.after(() => rm(root, { force: true, recursive: true }));
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  const write = async (target, value) => {
    await mkdir(dirname(join(root, target)), { recursive: true });
    await writeFile(join(root, target), JSON.stringify(value));
  };
  const registry = (...events) => write(ledger, { kind: registryKind, version: 1, events });
  const article = value => write(path, value);
  const commit = message => {
    git("add", "-A");
    git("commit", "-qm", message);
    return git("rev-parse", "HEAD");
  };
  git("init", "-q");
  git("config", "user.name", "Fixture");
  git("config", "user.email", "fixture@example.invalid");
  git("config", "commit.gpgsign", "false");
  await article(data);
  if (withLedger) await registry();
  const base = commit("Publish article");
  const blob = git("rev-parse", `${base}:${path}`);
  const event = { id: `article:${slug}`, slug, operation: "delete", at, sourceCommit: base, blob };
  return { root, git, registry, article, commit, base, event, remove: () => rm(join(root, path)) };
}

test("verifica eliminazione, ripristino dello stesso blob e seconda eliminazione", async t => {
  const r = await repository(t);
  await r.remove();
  await r.registry(r.event);
  const deletion = r.commit("Delete");
  const restore = { ...r.event, operation: "restore" };
  await r.article(data);
  await r.registry(r.event, restore);
  const restored = r.commit("Restore");
  await r.article({ ...data, title: "Test update" });
  const edited = r.commit("Edit restored article");
  await r.remove();
  await r.registry(r.event, restore, { ...r.event, sourceCommit: edited, blob: r.git("rev-parse", `${edited}:${path}`) });
  const second = r.commit("Delete again");
  assert.doesNotThrow(() => checkDeletionTransitions(r.base, second, r.root));
  assert.doesNotThrow(() => checkDeletionTransitions(deletion, restored, r.root));
});

test("intercetta anche una cancellazione irregolare reintrodotta nello stesso push", async t => {
  const r = await repository(t);
  await r.remove();
  r.commit("Unrecorded deletion");
  await r.article(data);
  const head = r.commit("Re-add");
  assert.throws(() => checkDeletionTransitions(r.base, head, r.root), /Transizioni non registrate/);
});

test("blocca riscrittura, perdita, evento spurio e blob incoerente", async t => {
  const r = await repository(t);
  await r.remove();
  await r.registry(r.event);
  const base = r.commit("Delete");
  for (const [label, change, error] of [
    ["rewrite", () => r.registry({ ...r.event, at: "2026-09-11T13:00:00.000Z" }), /riscritto/],
    ["lost", () => rm(join(r.root, ledger)), /mancante/],
    ["truncated", () => r.registry(), /troncato/],
    ["unregistered restore", () => r.article(data), /inventario non concordano/],
  ]) {
    r.git("reset", "--hard", base);
    await change();
    assert.throws(() => checkDeletionTransitions(base, r.commit(label), r.root), error);
  }
  r.git("reset", "--hard", r.base);
  await r.remove();
  await r.registry({ ...r.event, blob: "a".repeat(40) });
  assert.throws(() => checkDeletionTransitions(r.base, r.commit("Invalid blob"), r.root), /Blob sorgente errato/);
  r.git("reset", "--hard", r.base);
  await r.article({ ...data, title: "Unrelated edit" });
  await r.registry(r.event, { ...r.event, operation: "restore" });
  assert.throws(() => checkDeletionTransitions(r.base, r.commit("Spurious events"), r.root), /senza transizione/);
  assert.throws(() => parseRegistry({ kind: registryKind, version: 1, events: [{ ...r.event, body: "testo da non conservare" }] }), /Campi non ammessi/);
});

test("verifica retroattivamente il commit Git di eliminazione solo al bootstrap", async t => {
  const r = await repository(t, false);
  await r.remove();
  const deletionCommit = r.commit("Historic deletion");
  const timestamp = new Date(r.git("show", "-s", "--format=%cI", deletionCommit)).toISOString();
  await r.registry();
  const omitted = r.commit("Empty ledger");
  assert.throws(() => checkDeletionTransitions(deletionCommit, omitted, r.root, [deletionCommit]), /storica obbligatoria assente/);
  r.git("reset", "--hard", deletionCommit);
  await r.registry({ ...r.event, at: timestamp, deletionCommit });
  const bootstrap = r.commit("Track history");
  assert.doesNotThrow(() => checkDeletionTransitions(deletionCommit, bootstrap, r.root, [deletionCommit]));
  await r.registry({ ...r.event, at, deletionCommit });
  assert.throws(() => checkDeletionTransitions(bootstrap, r.commit("Rewrite history"), r.root), /riscritto/);
});
