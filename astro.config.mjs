// @ts-check

import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"
import react from "@astrojs/react"

// The design studio works on local files through the design-system's own server
// (`bun run studio` in ../mainApp/design-system). It is added in `astro dev`
// only, so it is never part of the published site.
/** @type {import("astro").AstroIntegration} */
const studio = {
  name: "dukafi-studio",
  hooks: {
    "astro:config:setup": ({ command, injectRoute }) => {
      if (command === "dev") injectRoute({ pattern: "/studio", entrypoint: "./src/studio/page.astro" })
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
