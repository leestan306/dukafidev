// @ts-check

import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"
import react from "@astrojs/react"

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [react()],
  // Also 308s in vercel.json; these meta-refresh pages are the fallback.
  redirects: {
    '/privacy-policy': '/privacy',
    '/terms-of-service': '/terms',
    '/cookie-policy': '/cookies',
  },
})
