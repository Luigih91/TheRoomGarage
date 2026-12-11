import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { checkFields, validateContent } from "../scripts/check-content.mjs";

test("compatibilità Decap di tutti i documenti editoriali e asset esistenti", async () => {
  await validateContent();
  const schema = JSON.parse(await readFile("public/admin/config.yml", "utf8"));
  const article = JSON.parse(await readFile("content/articles/dentro-la-notte-di-suzuka.json", "utf8"));
  const fields = schema.collections.find(collection => collection.name === "articles").fields;
  assert.ok(fields.some(field => field.name === "tags"));
  assert.equal(schema.backend.branch, "migration-independent-hosting");
  assert.equal(schema.publish_mode, "editorial_workflow");
  const { seo, ...draftWithoutSEO } = article;
  assert.doesNotThrow(() => checkFields({
    ...draftWithoutSEO, editorial_status: "draft", published_at: "2026-12-10T12:00:00.000+01:00",
  }, fields, article.slug));
  assert.throws(() => checkFields({ ...article, untouchedField: "valore" }, fields, article.slug), /assente dallo schema/);
  assert.throws(() => checkFields({ ...article, image_url: "/media/documento.html" }, fields, article.slug), /non valido/);
});

test("fonti facoltative, ma entrambe le etichette e l’URL sono richiesti per ogni fonte", async () => {
  const schema = JSON.parse(await readFile("public/admin/config.yml", "utf8"));
  const collection = schema.collections.find(item => item.name === "articles");
  const field = collection.fields.find(item => item.name === "sources");
  const valid = { label: { it: "Fonte", en: "Source" }, url: "https://example.invalid/" };
  for (const record of [{}, { sources: [] }, { sources: [valid] }]) {
    assert.doesNotThrow(() => checkFields(record, [field], "articolo"));
  }
  for (const [source, path] of [
    [{ url: valid.url }, /label: campo obbligatorio/],
    [{ ...valid, label: { en: "Source" } }, /label.it: campo obbligatorio/],
    [{ ...valid, label: { it: "Fonte" } }, /label.en: campo obbligatorio/],
    [{ label: valid.label }, /url: campo obbligatorio/],
  ]) {
    assert.throws(() => checkFields({ sources: [source] }, [field], "articolo"), path);
  }
});

test("prePublish richiede Pronto e protegge le demo", async () => {
  const { runInNewContext } = await import("node:vm");
  const config = JSON.parse(await readFile("public/admin/config.yml", "utf8"));
  const archived = JSON.parse(await readFile("public/admin/protected-demo.json", "utf8"));
  const source = await readFile("public/admin/editor.js", "utf8");
  const callbacks = new Map();
  const cms = {
    registerPreviewStyle() {}, registerPreviewTemplate() {},
    registerEventListener({ name, handler }) { callbacks.set(name, handler); },
    init() {},
  };
  await runInNewContext(source.replace(/loadEditor\(\)\.catch\([\s\S]+$/, "loadEditor()"), {
    window: { CMS: cms, createClass: value => value },
    document: { body: { dataset: {} }, getElementById: () => ({ remove() {} }) },
    location: { hostname: "private.example.invalid", origin: "https://private.example.invalid" },
    fetch: async path => ({ ok: true, json: () => path.endsWith("config.yml") ? config : archived }),
  });
  const entry = (slug, status, editorialStatus) => ({
    entry: { get: key => ({ collection: "articles", slug, status })[key], getIn: () => editorialStatus },
  });
  for (const status of ["draft", "pending_review"]) {
    assert.throws(() => callbacks.get("prePublish")(entry("fixture", status, "published")), /Pronto/);
  }
  assert.throws(() => callbacks.get("prePublish")(entry(archived[0], "pending_publish", "published")), /DEMO/);
  assert.throws(() => callbacks.get("prePublish")(entry("fixture", "pending_publish", "draft")), /visibilità/);
  assert.doesNotThrow(() => callbacks.get("prePublish")(entry("fixture", "pending_publish", "published")));
  assert.doesNotThrow(() => callbacks.get("prePublish")(entry("fixture", "pending_publish", "withdrawn")));
});
