import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { LEGAL_PAGES, resolveLegal } from '@/lib/legal'
import { legalValues } from '@/content/legal/values'

/**
 * Dukafi's legal pages, from the Markdown drafts in src/content/legal/ with
 * every placeholder filled from values.ts. The build fails on a missing value.
 */
const drafts = import.meta.glob<string>('./content/legal/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

const legal = defineCollection({
  loader: {
    name: 'dukafi-legal',
    load: async ({ store, renderMarkdown, parseData }) => {
      store.clear()
      for (const page of LEGAL_PAGES) {
        const source = drafts[`./content/legal/${page.file}`]
        if (source === undefined) throw new Error(`Missing legal draft src/content/legal/${page.file}`)
        const { title, dates, markdown } = resolveLegal(source, legalValues, page.file)
        const data = await parseData({ id: page.slug, data: { title, dates, short: page.short } })
        store.set({ id: page.slug, data, body: markdown, rendered: await renderMarkdown(markdown) })
      }
    },
  },
  schema: z.object({ title: z.string(), dates: z.string(), short: z.string() }),
})

export const collections = { legal }
