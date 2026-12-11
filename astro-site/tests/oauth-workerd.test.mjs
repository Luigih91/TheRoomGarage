import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const fromWrangler = createRequire(require.resolve("wrangler/package.json"));
const { build } = fromWrangler("esbuild");
const { Miniflare, Response: RuntimeResponse, convertV4MiniflareOptions } = fromWrangler("miniflare");

test("OAuth in workerd: POST, PKCE, redirect bloccato e scadenza del fetch", async () => {
  const script = await build({
    stdin: {
      contents: `import { createWorker } from "./worker.js";
        export default createWorker({ authenticate: async () => ({ sub: "test-editor" }) });`,
      resolveDir: fileURLToPath(new URL("../staging/", import.meta.url)),
    },
    bundle: true, format: "esm", write: false,
  });
  const config = JSON.parse(await readFile(new URL("../wrangler.jsonc", import.meta.url), "utf8"));
  const origin = "https://local-oauth.example.invalid";
  const outbound = [];
  let mode = "success";
  const mf = new Miniflare(convertV4MiniflareOptions({
    modules: true, script: script.outputFiles[0].text,
    compatibilityDate: config.compatibility_date,
    bindings: {
      STAGING_ORIGIN: origin, GITHUB_CLIENT_ID: "test-client",
      GITHUB_CLIENT_SECRET: "test&client+secret",
    },
    outboundService: async request => {
      outbound.push({
        url: request.url, method: request.method, accept: request.headers.get("Accept"),
        type: request.headers.get("Content-Type"), body: await request.text(),
      });
      if (mode === "redirect") {
        return new RuntimeResponse(null, { status: 307, headers: { Location: "https://other.example.invalid/" } });
      }
      if (mode === "timeout") {
        await new Promise(resolve => setTimeout(resolve, 11000));
      }
      return RuntimeResponse.json({ access_token: "test-token", scope: "public_repo" });
    },
  }));

  async function callback() {
    const start = await mf.dispatchFetch(origin + "/oauth/auth", { redirect: "manual" });
    assert.equal(start.status, 302);
    const authorization = new URL(start.headers.get("Location"));
    const callback = new URL(origin + "/oauth/callback");
    callback.searchParams.set("code", "test-code");
    callback.searchParams.set("state", authorization.searchParams.get("state"));
    const result = await mf.dispatchFetch(callback.href, {
      headers: { Cookie: start.headers.get("Set-Cookie").split(";")[0] },
    });
    return { result, authorization };
  }

  try {
    const { result, authorization } = await callback();
    assert.equal(result.status, 200);
    assert.match(await result.text(), /authorization:github:success/);
    assert.equal(outbound.length, 1);
    const [post] = outbound;
    assert.equal(post.url, "https://github.com/login/oauth/access_token");
    assert.equal(post.method, "POST");
    assert.equal(post.accept, "application/json");
    assert.equal(post.type, "application/x-www-form-urlencoded");
    const form = new URLSearchParams(post.body);
    assert.equal(form.get("client_id"), "test-client");
    assert.equal(form.get("client_secret"), "test&client+secret");
    assert.equal(form.get("code"), "test-code");
    assert.equal(form.get("redirect_uri"), origin + "/oauth/callback");
    const verifier = form.get("code_verifier");
    assert.match(verifier, /^[A-Za-z0-9_-]{43}$/);
    const hash = Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    assert.equal(authorization.searchParams.get("code_challenge"), hash.toString("base64url"));

    for (const [failureMode, diagnostic] of [["redirect", "GH_REDIRECT_BLOCKED"], ["timeout", "GH_TIMEOUT"]]) {
      mode = failureMode;
      outbound.length = 0;
      const { result } = await callback();
      assert.equal(result.status, 400);
      const html = await result.text();
      assert.ok(html.includes(diagnostic));
      assert.doesNotMatch(html, /other\.example\.invalid|test-token|test-code|test&client/);
      assert.equal(outbound.length, 1, "nessun redirect seguito e nessuno scambio ripetuto");
    }
  } finally {
    await mf.dispose();
  }
});
