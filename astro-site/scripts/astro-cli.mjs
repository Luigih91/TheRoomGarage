import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";

const require = createRequire(import.meta.url);
const manifest = require.resolve("astro/package.json");
const cli = resolve(dirname(manifest), require(manifest).bin.astro);
const result = spawnSync(process.execPath, [cli, ...process.argv.slice(2)], {
  stdio: "inherit",
  env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" },
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
