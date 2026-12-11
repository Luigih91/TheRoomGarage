import { readFile, readdir } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { brotliDecompressSync, gunzipSync } from "node:zlib";
import { parse } from "@babel/parser";
import { decodeHTML } from "entities";
import { registryKind } from "./deleted-articles.mjs";

const js = new Set([".js", ".mjs", ".cjs"]);
const json = new Set([".json", ".map", ".webmanifest"]);
const html = new Set([".html", ".htm"]);
const text = new Set([".xml", ".rss", ".atom", ".svg", ".txt", ".css", ".yml", ".yaml", ".md"]);
const compressed = new Map([[".br", brotliDecompressSync], [".gz", gunzipSync]]);
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const siteHosts = new Set(["theroomgarage.it", "www.theroomgarage.it", "trg-private-staging.luigih91.workers.dev"]);

function decoded(value) {
  // A URL or an island prop can be escaped at more than one serialization layer.
  for (let layer = 0; layer < 3; layer++) {
    const next = decodeHTML(value)
      .replace(/(?:%[0-9a-f]{2})+/gi, bytes => {
        try {
          return decodeURIComponent(bytes);
        } catch {
          return bytes.replace(/%([0-7][0-9a-f])/gi, (_, code) => String.fromCharCode(parseInt(code, 16)));
        }
      })
      .replace(/\\(?:u\{([0-9a-f]{1,6})\}|u([0-9a-f]{4})|x([0-9a-f]{2})|(\/))/gi,
        (escape, cp, u, x, slash) => {
          if (slash) return slash;
          const code = parseInt(cp ?? u ?? x, 16);
          return code <= 0x10ffff ? String.fromCodePoint(code) : escape;
        });
    if (next === value) break;
    value = next;
  }
  return value;
}

function staticString(node) {
  if (node?.type === "StringLiteral") return node.value;
  if (node?.type === "BinaryExpression" && node.operator === "+") {
    const left = staticString(node.left);
    const right = staticString(node.right);
    if (left !== undefined && right !== undefined) return left + right;
  }
  if (node?.type === "TemplateLiteral") {
    const parts = node.expressions.map(staticString);
    if (parts.every(part => part !== undefined) && node.quasis.every(part => part.value.cooked !== null)) {
      return node.quasis.map((part, i) => part.value.cooked + (parts[i] ?? "")).join("");
    }
  }
}

function scanJavaScript(source, inspect, record) {
  const stack = [parse(source, { sourceType: "unambiguous", attachComment: false }).program];
  while (stack.length) {
    const node = stack.pop();
    const value = staticString(node);
    if (value !== undefined) {
      inspect(value);
      continue;
    }
    if (node.type === "ObjectExpression") {
      const fields = new Map(node.properties.filter(property => property.type === "ObjectProperty").map(property => [
        staticString(property.key) ?? (!property.computed && property.key.name),
        property.value,
      ]));
      if (fields.has("editorial_status") && !fields.has("audio_url")) {
        record(staticString(fields.get("slug")));
      }
    }
    for (const child of Object.values(node)) {
      if (Array.isArray(child)) {
        for (const item of child) if (item?.type) stack.push(item);
      } else if (child?.type) {
        stack.push(child);
      }
    }
  }
}

function scanJSON(source, inspect, record) {
  const stack = [JSON.parse(source)];
  while (stack.length) {
    const value = stack.pop();
    if (typeof value === "string") {
      inspect(value);
    } else if (value && typeof value === "object") {
      if (Object.hasOwn(value, "editorial_status") && !Object.hasOwn(value, "audio_url")) record(value.slug);
      for (const child of Object.values(value)) stack.push(child);
    }
  }
}

function checkArtifact(source, extension, all, visible, file) {
  const reject = slug => { throw new Error(`Artefatto editoriale non autorizzato: ${file} · ${slug}`); };
  const record = slug => {
    if (typeof slug !== "string") return;
    const value = decoded(slug);
    if (slugPattern.test(value) && !visible.has(value)) reject(value);
  };
  const inspect = input => {
    const value = decoded(input);
    if (value.includes(registryKind)) throw new Error(`Registro eliminazioni presente nella build: ${file}`);
    for (const match of value.matchAll(/(?<![\p{L}\p{N}/_-])(?:(?:https?:)?\/\/([a-z0-9.:-]+))?\/articolo\/([a-z0-9]+(?:-[a-z0-9]+)*)(?![\p{L}\p{N}_-])/gu)) {
      if (!match[1] || siteHosts.has(match[1])) record(match[2]);
    }
    if (all.size === visible.size) return;
    const check = slug => {
      if (all.has(slug) && !visible.has(slug)) reject(slug);
    };
    check(value.trim());
    // Generated HTML and payload strings can contain serialized JSON or attribute values.
    for (const match of value.matchAll(/(["'`])([a-z0-9]+(?:-[a-z0-9]+)*)\1/g)) check(match[2]);
  };
  if (js.has(extension)) return scanJavaScript(source, inspect, record);
  if (json.has(extension)) return scanJSON(source, inspect, record);
  if (html.has(extension)) {
    source = source.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, (_, attrs, body) => {
      const type = attrs.match(/\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)?.slice(1).find(Boolean);
      if (body.trim()) {
        if (type?.endsWith("json")) scanJSON(body, inspect, record);
        else if (!type || /^(module|(?:text|application)\/(?:java|ecma)script)$/i.test(type)) {
          scanJavaScript(body, inspect, record);
        } else {
          inspect(body);
        }
      }
      return "";
    });
  }
  inspect(source);
}

export async function scanEditorialArtifacts(directory, all, visible) {
  const root = fileURLToPath(directory);
  async function visit(path) {
    for (const entry of await readdir(path, { withFileTypes: true })) {
      const filename = join(path, entry.name);
      if (entry.isDirectory()) {
        await visit(filename);
        continue;
      }
      if (!entry.isFile()) continue;
      if (/^deleted-articles\.json(?:\.(?:gz|br))?$/i.test(entry.name)) {
        throw new Error(`Registro eliminazioni presente nella build: ${relative(root, filename)}`);
      }
      const suffix = extname(entry.name).toLowerCase();
      const decode = compressed.get(suffix);
      const extension = decode ? extname(entry.name.slice(0, -suffix.length)).toLowerCase() : suffix;
      if (!js.has(extension) && !json.has(extension) && !html.has(extension) && !text.has(extension) &&
          !["_headers", "_redirects"].includes(entry.name)) continue;
      const buffer = await readFile(filename);
      const file = relative(root, filename);
      try {
        checkArtifact((decode ? decode(buffer) : buffer).toString("utf8"), extension, all, visible, file);
      } catch (error) {
        throw new Error(`Controllo artefatto ${file}: ${error.message}`, { cause: error });
      }
    }
  }
  await visit(root);
}
