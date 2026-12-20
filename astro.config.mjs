// @ts-check

import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"
import react from "@astrojs/react"

// The design studio works on local files through the design-system's own server
// (`bun run studio` in ../dukafi-design). It is added in `astro dev`
// only, so it is never part of the published site.
/** @type {import("astro").AstroIntegration} */
const studio = {
  name: "dukafi-studio",
  hooks: {
    "astro:config:setup": ({ command, injectRoute }) => {
      // One page for every studio address (/studio/sections/hero_banner…);
      // the app reads the path itself.
      if (command === "dev") injectRoute({ pattern: "/studio/[...path]", entrypoint: "./src/studio/page.astro", prerender: false })
    },
  },
}

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
    server: { proxy: { "/studio-api": "http://127.0.0.1:4777" } },
  },
  integrations: [react(), studio],
})
