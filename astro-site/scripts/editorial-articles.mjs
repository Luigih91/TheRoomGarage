import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const directory = new URL("../content/articles/", import.meta.url);
const moduleName = "virtual:editorial-articles";
const moduleId = "\0" + moduleName;

export function editorialArticles() {
  return {
    name: "editorial-articles",
    resolveId(id) {
      if (id === moduleName) return moduleId;
    },
    async load(id) {
      if (id !== moduleId) return;
      const names = await readdir(directory);
      this.addWatchFile(fileURLToPath(directory));
      const articles = [];
      for (const name of names.filter(name => name.endsWith(".json"))) {
        const file = new URL(name, directory);
        this.addWatchFile(fileURLToPath(file));
        const article = JSON.parse(await readFile(file, "utf8"));
        if (["demo", "published"].includes(article.editorial_status)) articles.push(article);
      }
      return `export default ${JSON.stringify(articles)};`;
    },
  };
}
