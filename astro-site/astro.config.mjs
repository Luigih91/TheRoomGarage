import { defineConfig } from "astro/config";
import react from "@astrojs/react";

import { editorialArticles } from "./scripts/editorial-articles.mjs";
import { prepareSports } from "./scripts/prepare-sports.mjs";

await prepareSports();

export default defineConfig({
  site: "https://theroomgarage.it",
  output: "static",
  devToolbar: { enabled: false },
  trailingSlash: "never",
  integrations: [react()],
  vite: { plugins: [editorialArticles()] },
});
