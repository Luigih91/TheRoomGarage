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
