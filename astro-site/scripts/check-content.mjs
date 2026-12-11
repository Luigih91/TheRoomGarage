import { readFile, readdir, access } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const readJSON = async (directory, path) => JSON.parse(await readFile(new URL(path, directory), "utf8"));
const formats = {
  image: /^\/media\/[a-zA-Z0-9_/-]+\.(?:avif|gif|jpe?g|png|webp)$/i,
  file: /^\/media\/[a-zA-Z0-9_/-]+\.mp3$/i,
};

export function checkFields(value, fields, path) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error(`${path}: atteso oggetto`);
  for (const key of Object.keys(value)) {
    if (!fields.some(field => field.name === key)) throw new Error(`${path}.${key}: campo assente dallo schema Decap`);
  }
  for (const field of fields) checkValue(value[field.name], field, `${path}.${field.name}`);
}

function checkValue(value, field, path) {
  if (value == null || value === "") {
    if (field.required === false) return;
    throw new Error(`${path}: campo obbligatorio`);
  }
  if (field.widget === "object") return checkFields(value, field.fields, path);
  if (field.widget === "list") {
    if (!Array.isArray(value) || (field.required !== false && !value.length)) {
      throw new Error(`${path}: attesa una lista valida`);
    }
    value.forEach((item, index) => {
      if (field.field) checkValue(item, field.field, `${path}[${index}]`);
      else checkFields(item, field.fields, `${path}[${index}]`);
    });
    return;
  }
  const format = formats[field.widget];
  const valid = field.widget === "select" ? field.options.some(option => (typeof option === "string" ? option : option.value) === value) :
    field.widget === "boolean" ? typeof value === "boolean" :
    field.widget === "number" ? Number.isInteger(value) && value >= (field.min ?? 0) :
    typeof value === "string" && value.trim().length > 0 &&
    (!format || format.test(value)) &&
    (!field.pattern || new RegExp(field.pattern[0]).test(value)) &&
    (field.widget !== "datetime" || /^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value) && Number.isFinite(Date.parse(value)));
  if (!valid) throw new Error(`${path}: valore non valido`);
}

export async function validateContent(directory = new URL("../", import.meta.url)) {
  const config = await readJSON(directory, "public/admin/config.yml");
  const demo = new Set(await readJSON(directory, "public/admin/protected-demo.json"));
  const inventory = await readJSON(directory, "../migration/inventory.json");
  const originalDemo = new Set(inventory.seed.articles.map(article => article.slug));
  if (originalDemo.size !== demo.size || [...originalDemo].some(slug => !demo.has(slug))) {
    throw new Error("Archivio DEMO incoerente con l’inventario");
  }
  const taxonomy = config.collections.find(collection => collection.name === "taxonomy").files[0];
  const categories = await readJSON(directory, "content/categories.json");
  checkFields(categories, taxonomy.fields, "categories");
  const slugs = categories.entries.map(item => item.slug);
  if (new Set(slugs).size !== slugs.length) throw new Error("Categorie con slug duplicato");
  for (const name of ["articles", "podcast"]) {
    const collection = config.collections.find(item => item.name === name);
    const entries = (await readdir(new URL(`content/${name}/`, directory))).filter(file => file.endsWith(".json"));
    if (name === "articles") {
      const filenames = new Set(entries);
      for (const slug of demo) {
        if (!filenames.has(`${slug}.json`)) throw new Error(`Articolo DEMO mancante: ${slug}`);
      }
    }
    for (const file of entries) {
      const record = await readJSON(directory, `content/${name}/${file}`);
      checkFields(record, collection.fields, file);
      if (file !== `${record.slug}.json`) throw new Error(`${file}: lo slug deve coincidere con il nome del file`);
      if (name === "articles") {
        if (demo.has(record.slug) !== (record.editorial_status === "demo")) {
          throw new Error(`${file}: stato DEMO protetto o non autorizzato`);
        }
        if (!slugs.includes(record.category)) throw new Error(`${file}: categoria sconosciuta`);
        if (record.kind === "video" && !/^\d{1,3}:[0-5]\d$/.test(record.duration ?? "")) throw new Error(`${file}: durata video non valida`);
        for (const source of record.sources ?? []) {
          const url = new URL(source.url);
          if (url.protocol !== "https:" || url.username || url.password) throw new Error(`${file}: fonte HTTPS senza credenziali richiesta`);
        }
      }
      await access(new URL(`public${record.image_url ?? record.audio_url}`, directory));
    }
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await validateContent();
  console.log("Contratto Decap/Astro verificato");
}
