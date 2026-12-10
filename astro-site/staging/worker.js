import { createRemoteJWKSet, jwtVerify } from "jose";
import inlineScripts from "./csp-inline.generated.js";

const issuerPattern = /^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/;
const noncePattern = /^[A-Za-z0-9_-]{43}$/;
const cookieName = "__Host-trg-oauth";
const keys = new Map();
const oauthLifetime = 600;
const mediaTypes = {
  avif: "image/avif", gif: "image/gif", jpg: "image/jpeg", jpeg: "image/jpeg",
  mp3: "audio/mpeg", png: "image/png", webp: "image/webp",
};

function contentPolicy(admin = false) {
  const scriptSrc = ["'self'", ...(admin ? [] : inlineScripts)].join(" ");
  const connectSrc = admin ? "'self' https://api.github.com" : "'self'";
  const imageSrc = admin ? "'self' data: blob: https://avatars.githubusercontent.com https://raw.githubusercontent.com" : "'self' data:";
  return [
    "default-src 'none'", `script-src ${scriptSrc}`, "style-src 'self' 'unsafe-inline'",
    `img-src ${imageSrc}`, "font-src 'self'", `connect-src ${connectSrc}`, "media-src 'self' blob:",
    "frame-src 'self' blob:", "worker-src 'self' blob:", "object-src 'none'", "base-uri 'none'",
    "form-action 'self'", "frame-ancestors 'self'",
  ].join("; ");
}

function privateResponse(body, { status = 200, headers = {} } = {}) {
  const result = new Headers(headers);
  for (const [name, value] of Object.entries({
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "X-Frame-Options": "SAMEORIGIN",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  })) result.set(name, value);
  if (!result.has("Content-Security-Policy")) {
    result.set("Content-Security-Policy", "default-src 'none'; base-uri 'none'; frame-ancestors 'none'");
  }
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
      maxTokenAge: "24h",
      requiredClaims: ["sub", "exp", "iat", "email"],
    });
    return typeof payload.email === "string" && payload.email && payload.sub ? payload : null;
  } catch {
    return null;
  }
}

function base64Url(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

const random = () => base64Url(crypto.getRandomValues(new Uint8Array(32)));
const digest = async text => base64Url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))));
const cookieKey = secret => crypto.subtle.importKey("raw",
  new TextEncoder().encode(`trg-oauth-cookie-v1:${secret}`), { name: "HMAC", hash: "SHA-256" },
  false, ["sign", "verify"]);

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
  const expires = Math.floor(Date.now() / 1000) + oauthLifetime;
  const value = [state, verifier, await digest(subject), expires].join(".");
  const signature = await crypto.subtle.sign("HMAC", await cookieKey(env.GITHUB_CLIENT_SECRET), new TextEncoder().encode(value));
  return privateResponse(null, { status: 302, headers: {
    Location: url.href,
    "Set-Cookie": cookie(`${value}.${base64Url(new Uint8Array(signature))}`, oauthLifetime),
  } });
}

async function finishOAuth(request, env, subject, getToken) {
  const url = new URL(request.url);
  const stored = request.headers.get("Cookie")?.split(/;\s*/).find(part => part.startsWith(`${cookieName}=`));
  const parts = (stored?.slice(cookieName.length + 1) ?? "").split(".");
  const [state, verifier, binding, expiry, signature] = parts;
  const code = url.searchParams.get("code");
  const failure = () => popup(env.STAGING_ORIGIN, "error", { message: "Autorizzazione GitHub non riuscita. Riprova dal pannello." }, 400);
  if (!noncePattern.test(state) || !noncePattern.test(verifier) ||
      url.searchParams.get("state") !== state || !code || !/^[a-zA-Z0-9_-]{1,256}$/.test(code) ||
      parts.length !== 5 || !noncePattern.test(signature) || !/^\d{10}$/.test(expiry) ||
      Number(expiry) <= Math.floor(Date.now() / 1000) || binding !== await digest(subject)) return failure();
  const rawSignature = Uint8Array.from(atob(signature.replaceAll("-", "+").replaceAll("_", "/")), c => c.charCodeAt(0));
  const signedValue = new TextEncoder().encode(parts.slice(0, 4).join("."));
  if (!await crypto.subtle.verify("HMAC", await cookieKey(env.GITHUB_CLIENT_SECRET), rawSignature, signedValue)) {
    return failure();
  }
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
        typeof data.scope !== "string" || data.scope.trim() !== "public_repo" ||
        (data.expires_in !== undefined && (!Number.isFinite(data.expires_in) || data.expires_in <= 0))) return failure();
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
      const rawPath = new URL(request.url).pathname;
      let pathname;
      try {
        if (/%(?:2f|5c|00)/i.test(rawPath)) return privateResponse(null, { status: 400 });
        pathname = decodeURIComponent(rawPath);
      } catch {
        return privateResponse(null, { status: 400 });
      }
      if (pathname === "/oauth/auth" || pathname === "/oauth/callback") {
        if (request.method !== "GET") return privateResponse(null, { status: 405 });
        if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
          return privateResponse("OAuth GitHub da configurare", { status: 503 });
        }
        return pathname === "/oauth/auth" ? startOAuth(env, identity.sub)
          : finishOAuth(request, env, identity.sub, getToken);
      }
      const mediaPath = pathname.startsWith("/media/");
      const mediaType = mediaPath ? mediaTypes[pathname.split(".").at(-1)?.toLowerCase()] : undefined;
      if (mediaPath && !mediaType) return privateResponse(null, { status: 404 });
      const asset = await env.ASSETS.fetch(request);
      if (mediaType && asset.ok && asset.headers.get("Content-Type")?.split(";")[0] !== mediaType) {
        return privateResponse(null, { status: 404 });
      }
      const headers = new Headers(asset.headers);
      const admin = pathname === "/admin" || pathname.startsWith("/admin/");
      headers.set("Content-Security-Policy", contentPolicy(admin));
      return privateResponse(asset.body, { status: asset.status, headers });
    },
  };
}

export default createWorker();
