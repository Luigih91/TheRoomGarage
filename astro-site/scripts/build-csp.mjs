import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = new URL("../dist/", import.meta.url);

async function inlineHashes(directory) {
  const hashes = new Set();
  for (const entry of await readdir(directory, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
    const html = await readFile(join(entry.parentPath, entry.name), "utf8");
    for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
      if (/\bsrc\s*=/i.test(attributes) || !body.trim()) continue;
      const hash = createHash("sha256").update(body.replace(/\r\n?/g, "\n")).digest("base64");
      hashes.add(`'sha256-${hash}'`);
    }
  }
  return [...hashes].sort();
}

const inline = await inlineHashes(root);
if (!inline.length) throw new Error("Script di idratazione Astro non trovati.");
await writeFile(new URL("../staging/csp-inline.generated.js", import.meta.url),
  `// Generated from dist by scripts/build-csp.mjs\nexport default ${JSON.stringify(inline)};\n`);
