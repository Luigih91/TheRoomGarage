import { createRemoteJWKSet, jwtVerify } from "jose";

const issuerPattern = /^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/;
const noncePattern = /^[A-Za-z0-9_-]{43}$/;
const cookieName = "__Host-trg-oauth";
const keys = new Map();

function privateResponse(body, { status = 200, headers = {} } = {}) {
  const result = new Headers(headers);
  for (const [name, value] of Object.entries({
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "X-Frame-Options": "SAMEORIGIN",
  })) result.set(name, value);
  return new Response(body, { status, headers: result });
}

function jwks(issuer) {
  if (!keys.has(issuer)) {
    keys.set(issuer, createRemoteJWKSet(new URL("/cdn-cgi/access/certs", issuer)));
  }
  return keys.get(issuer);
}

export async function verifyAccess(request, env, keyResolver = jwks) {
  const { ACCESS_ISSUER, ACCESS_AUD, STAGING_ORIGIN } = env;
  if (!issuerPattern.test(ACCESS_ISSUER ?? "") || !ACCESS_AUD || !STAGING_ORIGIN) return null;
  if (!STAGING_ORIGIN.startsWith("https://") || new URL(request.url).origin !== STAGING_ORIGIN) return null;
  const token = request.headers.get("Cf-Access-Jwt-Assertion");
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, keyResolver(ACCESS_ISSUER), {
      issuer: ACCESS_ISSUER,
      audience: ACCESS_AUD,
      algorithms: ["RS256"],
      requiredClaims: ["sub", "exp", "iat", "email"],
    });
    return typeof payload.email === "string" && payload.email ? payload : null;
  } catch {
    return null;
  }
}

function base64Url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

const random = () => base64Url(crypto.getRandomValues(new Uint8Array(32)));
const digest = async text => base64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))));
const cookie = (value, age) => `${cookieName}=${value}; Path=/; Max-Age=${age}; Secure; HttpOnly; SameSite=Lax`;

function encodedJSON(value) {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

function popup(origin, result, data, status = 200) {
  const nonce = random();
  const message = `authorization:github:${result}:${JSON.stringify(data)}`;
  return privateResponse(`<!doctype html><html lang="it"><meta charset="utf-8"><title>GitHub · The Room Garage</title><p>Puoi chiudere questa finestra.</p>
<script nonce="${nonce}">
const origin = ${encodedJSON(origin)};
const parentWindow = window.opener;
if (parentWindow) {
  window.addEventListener("message", function finish(event) {
    if (event.source !== parentWindow || event.origin !== origin || event.data !== "authorizing:github") return;
    window.removeEventListener("message", finish);
    parentWindow.postMessage(${encodedJSON(message)}, origin);
  });
  parentWindow.postMessage("authorizing:github", origin);
}
</script></html>`, { status, headers: {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Security-Policy": `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'`,
    "Set-Cookie": cookie("", 0),
  } });
}

async function startOAuth(env, subject) {
  const state = random(), verifier = random();
  const url = new URL("https://github.com/login/oauth/authorize");
  url.search = new URLSearchParams({
    client_id: env.GITHUB_CLIENT_ID,
    redirect_uri: `${env.STAGING_ORIGIN}/oauth/callback`,
    response_type: "code",
    scope: "public_repo",
    state,
    code_challenge: await digest(verifier),
    code_challenge_method: "S256",
  });
  return privateResponse(null, { status: 302, headers: {
    Location: url.href,
    "Set-Cookie": cookie([state, verifier, await digest(subject)].join("."), 600),
  } });
}

async function finishOAuth(request, env, subject, getToken) {
  const url = new URL(request.url);
  const stored = request.headers.get("Cookie")?.split(/;\s*/).find(part => part.startsWith(`${cookieName}=`));
  const [state, verifier, binding] = (stored?.slice(cookieName.length + 1) ?? "").split(".");
  const code = url.searchParams.get("code");
  const failure = () => popup(env.STAGING_ORIGIN, "error", { message: "Autorizzazione GitHub non riuscita. Riprova dal pannello." }, 400);
  if (!noncePattern.test(state) || !noncePattern.test(verifier) ||
      url.searchParams.get("state") !== state || !code || !/^[a-zA-Z0-9_-]{1,256}$/.test(code) ||
      binding !== await digest(subject)) return failure();
  try {
    const response = await getToken("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
      redirect: "error",
      body: new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        code_verifier: verifier,
        redirect_uri: `${env.STAGING_ORIGIN}/oauth/callback`,
      }),
    });
    if (!response.ok) return failure();
    const data = await response.json();
    if (typeof data.access_token !== "string" || !data.access_token ||
        !/(^|,)public_repo(,|$)/.test(data.scope ?? "")) return failure();
    return popup(env.STAGING_ORIGIN, "success", { token: data.access_token, provider: "github" });
  } catch {
    return failure();
  }
}

export function createWorker({ authenticate = verifyAccess, getToken = fetch } = {}) {
  return {
    async fetch(request, env) {
      const identity = await authenticate(request, env);
      if (!identity) return privateResponse("Accesso riservato", { status: 403 });
      if (!["GET", "HEAD"].includes(request.method)) return privateResponse(null, { status: 405 });
      const { pathname } = new URL(request.url);
      if (pathname === "/oauth/auth" || pathname === "/oauth/callback") {
        if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
          return privateResponse("OAuth GitHub da configurare", { status: 503 });
        }
        return pathname === "/oauth/auth" ? startOAuth(env, identity.sub)
          : finishOAuth(request, env, identity.sub, getToken);
      }
      if (pathname.startsWith("/media/") && !/\.(avif|gif|jpe?g|mp3|png|webp)$/i.test(pathname)) {
        return privateResponse(null, { status: 404 });
      }
      const asset = await env.ASSETS.fetch(request);
      return privateResponse(asset.body, { status: asset.status, headers: asset.headers });
    },
  };
}

export default createWorker();
