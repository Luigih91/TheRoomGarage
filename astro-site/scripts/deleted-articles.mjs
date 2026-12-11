import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

export const registryKind = "editorial-deletion-registry";
export const registryPath = "editorial/deleted-articles.json";
const sha = /^[a-f0-9]{40}$/;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseRegistry(registry) {
  assert.deepEqual(Object.keys(registry).sort(), ["events", "kind", "version"]);
  assert.equal(registry.kind, registryKind);
  assert.equal(registry.version, 1, "Versione del registro eliminazioni non supportata");
  assert.ok(Array.isArray(registry.events), "Eventi del registro obbligatori");
  const latest = new Map();
  for (const event of registry.events) {
    const { id, slug, operation, at, sourceCommit, blob, deletionCommit } = event;
    const keys = ["at", "blob", "id", "operation", "slug", "sourceCommit"];
    if (Object.hasOwn(event, "deletionCommit")) {
      keys.push("deletionCommit");
      assert.ok(operation === "delete" && typeof deletionCommit === "string" && sha.test(deletionCommit),
        "Commit di eliminazione retroattivo non valido");
    }
    assert.deepEqual(Object.keys(event).sort(), keys.sort(), "Campi non ammessi nel registro");
    assert.ok(typeof slug === "string" && slugPattern.test(slug) && id === `article:${slug}`, "Identificativo o slug non valido");
    assert.ok(typeof sourceCommit === "string" && sha.test(sourceCommit) && typeof blob === "string" && sha.test(blob), "Commit o blob non valido");
    assert.ok(typeof at === "string" && Number.isFinite(Date.parse(at)) && new Date(at).toISOString() === at, "Data UTC non valida");
    const previous = latest.get(slug);
    assert.equal(operation, previous?.operation === "delete" ? "restore" : "delete", `Transizione non valida: ${slug}`);
    if (previous) assert.ok(at >= previous.at, `Cronologia fuori ordine: ${slug}`);
    if (operation === "restore") {
      assert.equal(blob, previous.blob, `Il ripristino deve reintegrare il blob eliminato: ${slug}`);
    }
    latest.set(slug, event);
  }
  return latest;
}

export async function readDeletedArticles(directory) {
  return parseRegistry(JSON.parse(await readFile(new URL(registryPath, directory), "utf8")));
}

export function checkRegistryInventory(latest, slugs) {
  for (const [slug, event] of latest) {
    assert.equal(slugs.has(slug), event.operation === "restore", `Registro e inventario non concordano: ${slug}`);
  }
}
