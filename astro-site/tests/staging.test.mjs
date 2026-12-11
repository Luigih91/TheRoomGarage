import { test } from "node:test";
import assert from "node:assert/strict";
import { generateKeyPair, SignJWT } from "jose";
import worker, { createWorker, verifyAccess } from "../staging/worker.js";

const origin = "https://preview.example.invalid";
const env = {
  STAGING_ORIGIN: origin, ACCESS_ISSUER: "https://test.cloudflareaccess.com", ACCESS_AUD: "fixture-aud",
  GITHUB_CLIENT_ID: "fixture-client", GITHUB_CLIENT_SECRET: "fixture-only",
  ASSETS: { fetch: () => new Response("asset autorizzato") },
};
const request = (path, init) => new Request(origin + path, init);

test("staging chiuso prima di interrogare asset, feed, admin e OAuth", async () => {
  for (const path of ["/", "/admin/", "/admin/decap.js", "/media/trofeo.webp", "/brand/lockup.webp", "/brand/logo-official.webp", "/oauth/auth", "/api/rss.xml", "/sitemap.xml", "/articolo/dentro-la-notte-di-suzuka"]) {
    const response = await worker.fetch(request(path, { headers: { "Cf-Access-Authenticated-User-Email": "editor@example.invalid" } }), env);
    assert.equal(response.status, 403, path);
    assert.match(response.headers.get("cache-control"), /no-store/);
    assert.match(response.headers.get("x-robots-tag"), /noindex/);
  }
  assert.equal((await worker.fetch(request("/"), {})).status, 403);
});

test("Access richiede firma, issuer, audience, e-mail, scadenza e host corretti", async () => {
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const sign = ({ aud = env.ACCESS_AUD, issuer = env.ACCESS_ISSUER, expiry = "1h", issued = Math.floor(Date.now() / 1000), email = "owner@example.invalid" } = {}) =>
    new SignJWT({ email }).setProtectedHeader({ alg: "RS256" }).setSubject("editor")
      .setIssuedAt(issued).setIssuer(issuer).setAudience(aud).setExpirationTime(expiry).sign(privateKey);
  const verify = token => verifyAccess(request("/", { headers: { "Cf-Access-Jwt-Assertion": token } }), env, () => publicKey);
  const good = await sign();
  assert.equal((await verify(good)).sub, "editor");
  for (const invalid of [good + "broken", await sign({ aud: "another" }),
    await sign({ issuer: "https://other.cloudflareaccess.com" }), await sign({ expiry: 1 }), await sign({ issued: Math.floor(Date.now() / 1000) - 25 * 3600 }), await sign({ email: "" })]) {
    assert.equal(await verify(invalid), null);
  }
  assert.equal(await verifyAccess(new Request("https://alt.example.invalid/"), env), null);
});

test("OAuth usa PKCE, verifica stato e identità, e scambia il codice solo server-side", async () => {
  let exchange = 0;
  let subject = "editor";
  let tokenReply = { access_token: "mock-token", scope: "public_repo" };
  const fake = createWorker({
    authenticate: async () => ({ sub: subject }),
    getToken: async (target, options) => {
      exchange++;
      assert.equal(target, "https://github.com/login/oauth/access_token");
      assert.equal(options.body.get("code"), "example-code");
      assert.match(options.body.get("code_verifier"), /^[A-Za-z0-9_-]{43}$/);
      assert.equal(options.body.get("redirect_uri"), origin + "/oauth/callback");
      return Response.json(tokenReply);
    },
  });
  assert.equal((await fake.fetch(request("/oauth/auth"), { ...env, GITHUB_CLIENT_SECRET: undefined })).status, 503);
  assert.equal((await fake.fetch(request("/media/upload.html"), env)).status, 404);
  assert.equal((await fake.fetch(request("/%6dedia/upload.html"), env)).status, 404);
  assert.equal((await fake.fetch(request("/media/other%2Fcover.webp"), env)).status, 400);
  assert.equal((await fake.fetch(request("/media/cover.webp"), env)).status, 404);
  assert.equal((await fake.fetch(request("/oauth/auth", { method: "HEAD" }), env)).status, 405);
  assert.equal((await fake.fetch(request("/api/rss.xml"), env)).status, 200);
  const auth = await fake.fetch(request("/oauth/auth?scope=repo&redirect_uri=https://external.invalid"), env);
  assert.equal(auth.status, 302);
  const url = new URL(auth.headers.get("location"));
  assert.equal(url.origin, "https://github.com");
  assert.equal(url.searchParams.get("scope"), "public_repo");
  assert.equal(url.searchParams.get("redirect_uri"), origin + "/oauth/callback");
  assert.equal(url.searchParams.get("code_challenge_method"), "S256");
  const setCookie = auth.headers.get("set-cookie");
  assert.match(setCookie, /Secure; HttpOnly; SameSite=Lax/);
  const headers = { Cookie: setCookie.split(";")[0] };
  const path = `/oauth/callback?code=example-code&state=${url.searchParams.get("state")}`;
  const missing = await fake.fetch(request(path), env);
  assert.match(await missing.text(), /STATE_COOKIE/);
  const mismatch = await fake.fetch(request(path + "wrong", { headers }), env);
  assert.equal(mismatch.status, 400);
  assert.match(await mismatch.text(), /STATE_MISMATCH/);
  subject = "another";
  assert.equal((await fake.fetch(request(path, { headers }), env)).status, 400);
  const parts = headers.Cookie.split(".");
  parts[3] = String(Number(parts[3]) + 120);
  assert.equal((await fake.fetch(request(path, { headers: { Cookie: parts.join(".") } }), env)).status, 400);
  assert.equal(exchange, 0);
  subject = "editor";
  const result = await fake.fetch(request(path, { headers }), env);
  const body = await result.text();
  assert.equal(exchange, 1);
  assert.match(body, /event\.origin !== origin/);
  assert.match(body, /authorization:github:success/);
  assert.doesNotMatch(body, /fixture-only/);
  assert.match(result.headers.get("content-security-policy"), /nonce-/);
  assert.match(result.headers.get("set-cookie"), /Max-Age=0/);
  for (const [reply, expected] of [
    [{ access_token: "mock-token", scope: "public_repo,repo" }, "GH_SCOPE"],
    [{ access_token: "mock-token", scope: "", expires_in: 28800 }, "GH_SCOPE_EMPTY"],
    [{ access_token: "mock-token", scope: "public_repo", expires_in: 0 }, "GH_EXPIRY"],
    [{ error: "incorrect_code_verifier", error_description: "fixture-private-details" }, "GH_PKCE"],
    [{ error: "incorrect_client_credentials" }, "GH_CLIENT"],
    [{ error: "unknown", error_description: "fixture-private-details" }, "GH_EXCHANGE"],
  ]) {
    tokenReply = reply;
    const failure = await fake.fetch(request(path, { headers }), env);
    assert.equal(failure.status, 400);
    const html = await failure.text();
    assert.ok(html.includes(expected));
    assert.doesNotMatch(html, /mock-token|fixture-private-details|example-code|fixture-only/);
    assert.match(failure.headers.get("set-cookie"), /Max-Age=0/);
  }
  tokenReply = { access_token: "mock-token", scope: "public_repo", expires_in: 28800, token_type: "bearer" };
  assert.equal((await fake.fetch(request(path, { headers }), env)).status, 200);
});

test("OAuth distingue invocazione e trasporto senza esporre eccezioni", async () => {
  for (const [getToken, diagnostic] of [
    [() => { throw new TypeError("fixture-private-details"); }, "GH_FETCH_CALL"],
    [async () => { throw new Error("fixture-private-details"); }, "GH_TRANSPORT"],
    [() => new Response(new ReadableStream({
      start(controller) { controller.error(new Error("fixture-private-details")); },
    })), "GH_TRANSPORT"],
  ]) {
    const fake = createWorker({ authenticate: async () => ({ sub: "editor" }), getToken });
    const auth = await fake.fetch(request("/oauth/auth"), env);
    const state = new URL(auth.headers.get("Location")).searchParams.get("state");
    const headers = { Cookie: auth.headers.get("Set-Cookie").split(";")[0] };
    const response = await fake.fetch(request(`/oauth/callback?code=example-code&state=${state}`, { headers }), env);
    assert.equal(response.status, 400);
    const html = await response.text();
    assert.ok(html.includes(diagnostic));
    assert.doesNotMatch(html, /fixture-private-details|example-code|fixture-only/);
  }
});


test("CSP editoriale e pubblica senza script inline non verificati", async () => {
  const local = createWorker({ authenticate: async () => ({ sub: "editor" }) });
  const cms = await local.fetch(request("/admin/"), env);
  const csp = cms.headers.get("content-security-policy");
  assert.match(csp, /script-src 'self';/);
  assert.match(csp, /connect-src 'self' blob: https:\/\/api\.github\.com;/);
  const site = await local.fetch(request("/"), env);
  assert.match(site.headers.get("content-security-policy"), /script-src 'self' 'sha256-/);
  assert.match(site.headers.get("content-security-policy"), /connect-src 'self';/);
  assert.equal(site.headers.get("cross-origin-resource-policy"), "same-origin");
  assert.match(site.headers.get("cache-control"), /private, no-store/);
});
