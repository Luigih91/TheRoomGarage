import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checkRegistryInventory, parseRegistry, registryKind, registryPath } from "./deleted-articles.mjs";

const articles = "astro-site/content/articles/";
const registry = `astro-site/${registryPath}`;
const empty = { kind: registryKind, version: 1, events: [] };

export function checkDeletionTransitions(base, head, cwd = fileURLToPath(new URL("../../", import.meta.url)),
  requiredLegacyCommits = []) {
  assert.ok(/^[a-f0-9]{40}$/.test(base ?? "") && /^[a-f0-9]{40}$/.test(head ?? ""), "Servono gli SHA completi di base e testa");
  const run = (command, ...args) => execFileSync("git", [command, ...args], { cwd, encoding: "utf8" }).trim();
  const isAncestor = (from, to) => spawnSync("git", ["merge-base", "--is-ancestor", from, to], { cwd }).status === 0;
  const snapshot = revision => {
    const files = run("ls-tree", "-r", "-z", revision, "--", articles, registry);
    const articlesAt = new Map();
    let ledger = null;
    for (const file of files.split("\0")) {
      if (!file) continue;
      const [entry, path] = file.split("\t");
      const [, type, blob] = entry.split(" ");
      if (path === registry) {
        ledger = JSON.parse(run("cat-file", "blob", blob));
      } else if (type === "blob" && /^[-a-z0-9]+\.json$/.test(path.slice(articles.length))) {
        articlesAt.set(path.slice(articles.length, -5), blob);
      }
    }
    const latest = parseRegistry(ledger ?? empty);
    checkRegistryInventory(latest, articlesAt);
    return { ledger, latest, articlesAt };
  };

  assert.ok(isAncestor(base, head), "La base Git non è un antenato della testa");
  const revisions = run("rev-list", "--first-parent", "--reverse", `${base}..${head}`).split("\n").filter(Boolean);
  let parent = base;
  let previous = snapshot(base);
  for (const revision of revisions) {
    assert.equal(run("rev-parse", `${revision}^1`), parent, "La base deve appartenere alla catena first-parent");
    const current = snapshot(revision);
    assert.ok(current.ledger, "Registro eliminazioni mancante");
    const events = previous.ledger?.events ?? [];
    assert.deepEqual(current.ledger.events.slice(0, events.length), events, "Storico eliminazioni riscritto o troncato");
    const changes = new Map();
    for (const slug of previous.articlesAt.keys()) {
      if (!current.articlesAt.has(slug)) changes.set(slug, "delete");
    }
    for (const slug of current.articlesAt.keys()) {
      if (!previous.articlesAt.has(slug) && previous.latest.has(slug)) changes.set(slug, "restore");
    }
    for (const event of current.ledger.events.slice(events.length)) {
      const { slug, operation, sourceCommit, blob, deletionCommit, at } = event;
      assert.ok(isAncestor(sourceCommit, parent), `Commit sorgente fuori cronologia: ${slug}`);
      const path = `${articles}${slug}.json`;
      assert.equal(run("rev-parse", `${sourceCommit}:${path}`), blob, `Blob sorgente errato: ${slug}`);
      if (deletionCommit) {
        assert.ok(!previous.ledger && operation === "delete" && isAncestor(deletionCommit, parent),
          `Eliminazione retroattiva consentita solo al bootstrap: ${slug}`);
        assert.equal(run("rev-parse", `${deletionCommit}^1`), sourceCommit);
        assert.equal(run("ls-tree", deletionCommit, "--", path), "", `Eliminazione storica non verificata: ${slug}`);
        assert.equal(at, new Date(run("show", "-s", "--format=%cI", deletionCommit)).toISOString());
        assert.ok(!previous.articlesAt.has(slug), `L’articolo storico è ancora presente: ${slug}`);
      } else {
        assert.equal(changes.get(slug), operation, `Evento senza transizione corrispondente: ${slug}`);
        const actual = operation === "delete" ? previous.articlesAt : current.articlesAt;
        assert.equal(actual.get(slug), blob, `Blob della transizione errato: ${slug}`);
        changes.delete(slug);
      }
    }
    assert.equal(changes.size, 0, `Transizioni non registrate: ${[...changes.keys()].join(", ")}`);
    previous = current;
    parent = revision;
  }
  assert.equal(parent, head);
  assert.ok(previous.ledger, "Registro eliminazioni mancante");
  for (const commit of requiredLegacyCommits) {
    const removed = run("diff", "--diff-filter=D", "--name-only", `${commit}^1`, commit, "--", articles);
    for (const path of removed.split("\n").filter(path => path.endsWith(".json"))) {
      const slug = path.slice(articles.length, -5);
      assert.ok(previous.ledger.events.some(event => event.slug === slug && event.deletionCommit === commit),
        `Eliminazione storica obbligatoria assente: ${slug}`);
    }
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  checkDeletionTransitions(process.argv[2], process.argv[3], undefined, [
    "07a4f495a6efdcd68075d02dfa055c19136be301",
  ]);
  console.log("Cronologia Git del registro eliminazioni verificata");
}
