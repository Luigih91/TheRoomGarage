import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://theroomgarage.it",
  output: "static",
  trailingSlash: "never",
  integrations: [react()],
});
