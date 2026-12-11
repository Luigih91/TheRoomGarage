import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { test } from "node:test";

const require = createRequire(import.meta.url);

test("trim corretto nelle dipendenze e nei byte serviti da Decap", async () => {
  assert.equal(require("trim/package.json").version, "0.0.3");
  const upstream = require.resolve("decap-cms/dist/decap-cms.js");
  const served = await readFile("dist/admin/decap.js");
  assert.deepEqual(served, await readFile(upstream));
  const map = JSON.parse(await readFile(upstream + ".map", "utf8"));
  const trimSources = map.sources.filter(path => /node_modules\/trim\/index\.js$/.test(path));
  assert.equal(trimSources.length, 1);
  assert.match(trimSources[0], /trim@0\.0\.3\//);
  // Check generated code too: the right-side fallback walks backwards instead of using a regex replacement.
  const executable = served.toString("utf8");
  assert.ok(executable.includes('if(e.trimRight)return e.trimRight();for(var t=/\\s/,n=e.length;t.test(e.charAt(--n)););return e.slice(0,n+1)'));
});
