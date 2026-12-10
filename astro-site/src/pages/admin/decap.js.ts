import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
export const GET = async () => new Response(
  await readFile(require.resolve("decap-cms/dist/decap-cms.js")),
  { headers: { "Content-Type": "text/javascript; charset=utf-8" } }
);
