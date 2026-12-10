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
  for (const path of ["/", "/admin/", "/admin/decap.js", "/media/trofeo.webp", "/oauth/auth", "/api/rss.xml"]) {
    const response = await worker.fetch(request(path, { headers: { "Cf-Access-Authenticated-User-Email": "editor@example.invalid" } }), env);
    assert.equal(response.status, 403, path);
    assert.match(response.headers.get("cache-control"), /no-store/);
    assert.match(response.headers.get("x-robots-tag"), /noindex/);
  }
  assert.equal((await worker.fetch(request("/"), {})).status, 403);
});

test("Access richiede firma, issuer, audience, e-mail, scadenza e host corretti", async () => {
  const { privateKey, publicKey } = await generateKeyPair("RS256");
  const sign = ({ aud = env.ACCESS_AUD, issuer = env.ACCESS_ISSUER, expiry = "1h", email = "owner@example.invalid" } = {}) =>
    new SignJWT({ email }).setProtectedHeader({ alg: "RS256" }).setSubject("editor")
      .setIssuedAt().setIssuer(issuer).setAudience(aud).setExpirationTime(expiry).sign(privateKey);
  const verify = token => verifyAccess(request("/", { headers: { "Cf-Access-Jwt-Assertion": token } }), env, () => publicKey);
  const good = await sign();
  assert.equal((await verify(good)).sub, "editor");
  for (const invalid of [good + "broken", await sign({ aud: "another" }),
    await sign({ issuer: "https://other.cloudflareaccess.com" }), await sign({ expiry: 1 }), await sign({ email: "" })]) {
    assert.equal(await verify(invalid), null);
  }
  assert.equal(await verifyAccess(new Request("https://alt.example.invalid/"), env), null);
});

test("OAuth usa PKCE, verifica stato e identità, e scambia il codice solo server-side", async () => {
  let exchange = 0;
  let subject = "editor";
  const fake = createWorker({
    authenticate: async () => ({ sub: subject }),
    getToken: async (target, options) => {
      exchange++;
      assert.equal(target, "https://github.com/login/oauth/access_token");
      assert.equal(options.body.get("code"), "example-code");
      assert.match(options.body.get("code_verifier"), /^[A-Za-z0-9_-]{43}$/);
      assert.equal(options.body.get("redirect_uri"), origin + "/oauth/callback");
      return Response.json({ access_token: "mock-token", scope: "public_repo" });
    },
  });
  assert.equal((await fake.fetch(request("/oauth/auth"), { ...env, GITHUB_CLIENT_SECRET: undefined })).status, 503);
  assert.equal((await fake.fetch(request("/media/upload.html"), env)).status, 404);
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
  assert.equal((await fake.fetch(request(path + "wrong", { headers }), env)).status, 400);
  subject = "another";
  assert.equal((await fake.fetch(request(path, { headers }), env)).status, 400);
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
});
