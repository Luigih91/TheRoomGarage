import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createSnapshotProvider, eventPath } from "../src/lib/sport-model.mjs";
import { collectF1 } from "../scripts/refresh-f1.mjs";

const read = async path => JSON.parse(await readFile(path, "utf8"));

test("F1 conserva permalink storici, risultati attribuiti e calendario ufficiale 2027", async () => {
  const model = createSnapshotProvider(await read("src/lib/sport-summary.generated.json"));
  assert.equal(model.championship("f1", 2026).events.length, 23);
  assert.equal(model.championship("f1", 2026).standings[0].rows.length, 25);
  assert.equal(model.championship("f1", 2026).standings[0].rows[0].points, 442);
  assert.equal(model.event(2026, "f1", 16).country, "Malaysia");
  assert.equal(eventPath(2026, "f1", 1), "/gran-premio/1");
  assert.equal(model.championship("f1", 2027).events.length, 24);
  assert.equal(model.championship("f1", 2027).standings.length, 0);
  assert.equal(eventPath(2027, "f1", 1), "/evento/2027/f1/1");
  assert.equal(model.event(2026, "wrc", 14).status, "cancelled");
});

test("campionato o fonte indisponibili non producono valori sintetici", async () => {
  const model = createSnapshotProvider(await read("src/lib/sport-summary.generated.json"));
  const absent = model.championship("formula-regional", 2027);
  assert.deepEqual(absent.events, []);
  assert.deepEqual(absent.standings, []);
  assert.equal(absent.last_event, undefined);
  const calendar = await read("content/sport-calendars/2026-f1.json");
  await assert.rejects(collectF1(calendar, async () => { throw Error("HTTP 429"); }, async () => {}), /429/);
  await assert.rejects(collectF1(calendar, async () => ({ total: "0", offset: "0" }), async () => {}), /non disponibile/);
});

test("le pagine sportive avvisano dell'assenza del dato, senza classifiche demo", async () => {
  const f1 = await readFile("dist/gran-premio/1/index.html", "utf8");
  const wait = await readFile("dist/evento/2027/f1/1/index.html", "utf8");
  for (const html of [f1, wait]) assert.doesNotMatch(html, /Demo [ABC]|Fixture DEMO|Demo 0[123]/);
  assert.match(wait, /Dato verificato non disponibile/);
});
