// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: "https://nogoodcinema.com",
  output: "static",
  trailingSlash: "never",
  integrations: [
    sitemap({
      filter: (page) => page !== "https://nogoodcinema.com/consulting/thanks",
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
