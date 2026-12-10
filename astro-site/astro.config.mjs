import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://theroomgarage.it",
  output: "static",
  devToolbar: { enabled: false },
  trailingSlash: "never",
  integrations: [react()],
});
