// @ts-check
import { defineConfig } from "astro/config";
import vercel from "@astrojs/vercel";

// https://astro.build/config
export default defineConfig({
  site: "https://vacilatech-galapa.gov.co",

  // SSR configurado para serverless en Vercel para soportar los endpoints API
  output: "server",
  adapter: vercel(),

  // Variables de build
  vite: {
    build: {
      cssMinify: true,
    },
  },
});
