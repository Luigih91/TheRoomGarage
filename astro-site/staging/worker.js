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
  // Decap fetches its own blob URLs when backing up and saving draft uploads.
  const connectSrc = admin ? "'self' blob: https://api.github.com" : "'self'";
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

const githubErrors = new Map([
  ["access_denied", "GH_DENIED"],
  ["incorrect_client_credentials", "GH_CLIENT"],
  ["redirect_uri_mismatch", "GH_REDIRECT"],
  ["bad_verification_code", "GH_CODE"],
  ["incorrect_code_verifier", "GH_PKCE"],
  ["unverified_user_email", "GH_EMAIL"],
]);

function oauthFailure(origin, diagnostic) {
  return popup(origin, "error", {
    message: `Autorizzazione GitHub non riuscita. Riprova dal pannello. Rif. ${diagnostic}`,
  }, 400, diagnostic);
}

function popup(origin, result, data, status = 200, diagnostic = "OK") {
  const nonce = random();
  const message = `authorization:github:${result}:${JSON.stringify(data)}`;
  return privateResponse(`<!doctype html><html lang="it"><meta charset="utf-8"><title>GitHub · The Room Garage</title><p id="oauth-status">Esito OAuth: ${diagnostic}. Puoi chiudere questa finestra dopo il ritorno al pannello.</p>
<script nonce="${nonce}">
history.replaceState(null, "", "/oauth/callback");
const origin = ${encodedJSON(origin)};
const parentWindow = window.opener;
if (parentWindow) {
  window.addEventListener("message", function finish(event) {
    if (event.source !== parentWindow || event.origin !== origin || event.data !== "authorizing:github") return;
    window.removeEventListener("message", finish);
    clearTimeout(acknowledgement);
    parentWindow.postMessage(${encodedJSON(message)}, origin);
  });
  parentWindow.postMessage("authorizing:github", origin);
  const acknowledgement = setTimeout(() => {
    const status = document.getElementById("oauth-status");
    status.append(" Se il pannello non ha ricevuto l’esito, riferimento POPUP_ACK.");
  }, 3000);
} else {
  document.getElementById("oauth-status").append(" Finestra principale non disponibile. Riferimento POPUP_OPENER.");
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
  const failure = diagnostic => oauthFailure(env.STAGING_ORIGIN, diagnostic);
  if (!stored) return failure("STATE_COOKIE");
  if (parts.length !== 5 || !noncePattern.test(state) || !noncePattern.test(verifier) ||
      !noncePattern.test(signature) || !/^\d{10}$/.test(expiry)) return failure("STATE_FORMAT");
  if (Number(expiry) <= Math.floor(Date.now() / 1000)) return failure("STATE_EXPIRED");
  if (binding !== await digest(subject)) return failure("STATE_SUBJECT");
  if (url.searchParams.get("state") !== state) return failure("STATE_MISMATCH");
  const rawSignature = Uint8Array.from(atob(signature.replaceAll("-", "+").replaceAll("_", "/")), c => c.charCodeAt(0));
  const signedValue = new TextEncoder().encode(parts.slice(0, 4).join("."));
  if (!await crypto.subtle.verify("HMAC", await cookieKey(env.GITHUB_CLIENT_SECRET), rawSignature, signedValue)) {
    return failure("STATE_SIGNATURE");
  }

  const callbackError = url.searchParams.get("error");
  if (callbackError) return failure(githubErrors.get(callbackError) ?? "GH_CALLBACK");
  if (!code || !/^[a-zA-Z0-9_-]{1,256}$/.test(code)) return failure("CALLBACK_CODE");

  let signal, pending;
  try {
    signal = AbortSignal.timeout(10000);
    pending = getToken("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
      redirect: "manual",
      signal,
      body: new URLSearchParams({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        code_verifier: verifier,
        redirect_uri: `${env.STAGING_ORIGIN}/oauth/callback`,
      }),
    });
  } catch {
    return failure("GH_FETCH_CALL");
  }

  let response, body;
  try {
    response = await pending;
    // Inspect only the status. The OAuth credentials must never be resent to a redirect target.
    if (response.status >= 300 && response.status < 400) return failure("GH_REDIRECT_BLOCKED");
    body = await response.text();
  } catch {
    return failure(signal.aborted ? "GH_TIMEOUT" : "GH_TRANSPORT");
  }

  let data;
  try {
    data = JSON.parse(body);
  } catch {
    return failure(response.ok ? "GH_TOKEN" : "GH_HTTP");
  }
  if (typeof data?.error === "string") return failure(githubErrors.get(data.error) ?? "GH_EXCHANGE");
  if (!response.ok) return failure("GH_HTTP");
  if (typeof data?.access_token !== "string" || !data.access_token ||
      (data.token_type !== undefined && String(data.token_type).toLowerCase() !== "bearer")) {
    return failure("GH_TOKEN");
  }
  if (typeof data.scope !== "string" || !data.scope.trim()) return failure("GH_SCOPE_EMPTY");
  // Retain the least scope permitted by the OAuth App integration. Reject accumulated broader grants.
  if (data.scope.trim() !== "public_repo") return failure("GH_SCOPE");
  if (data.expires_in !== undefined && (!Number.isSafeInteger(data.expires_in) || data.expires_in <= 0)) {
    return failure("GH_EXPIRY");
  }
  return popup(env.STAGING_ORIGIN, "success", { token: data.access_token, provider: "github" });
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
