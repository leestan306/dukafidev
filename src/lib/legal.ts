/**
 * Turns a legal draft (Markdown with {{placeholders}} and {{#if}} blocks) into
 * publishable Markdown, plus its title and effective date line.
 */

type Values = Record<string, string | number | boolean>

/** The six published pages: URL slug → draft file in src/content/legal/. */
export const LEGAL_PAGES = [
  { slug: 'privacy', file: 'privacy-policy.md', short: 'Privacy' },
  { slug: 'terms', file: 'terms-of-service.md', short: 'Terms' },
  { slug: 'cookies', file: 'cookie-policy.md', short: 'Cookies' },
  { slug: 'acceptable-use', file: 'acceptable-use-policy.md', short: 'Acceptable use' },
  { slug: 'dpa', file: 'data-processing-agreement.md', short: 'DPA' },
  { slug: 'sub-processors', file: 'sub-processors.md', short: 'Sub-processors' },
] as const

const truthy = (v: unknown) => v !== undefined && v !== false && v !== '' && v !== 0

export function resolveLegal(source: string, values: Values, file: string) {
  // Drafting notes live in HTML comments; they never go on the page.
  let md = source.replace(/<!--[\s\S]*?-->/g, '')

  // {{#if x}}…{{else}}…{{/if}}, innermost first so nesting works.
  const block = /\{\{#if (\w+)\}\}((?:(?!\{\{#if )[\s\S])*?)\{\{\/if\}\}/
  for (let m = md.match(block); m; m = md.match(block)) {
    const [whole, name, body] = m
    if (!(name in values)) throw new Error(`${file}: no value for {{#if ${name}}} in values.ts`)
    const [yes, no = ''] = body.split('{{else}}')
    md = md.replace(whole, truthy(values[name]) ? yes : no)
  }

  md = md.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    if (!(name in values)) throw new Error(`${file}: no value for {{${name}}} in values.ts`)
    return String(values[name])
  })
  if (/\{\{|\}\}/.test(md)) throw new Error(`${file}: an unresolved {{…}} is left`)

  // The page layout shows the title and the dates itself.
  const title = md.match(/^# (.+)$/m)?.[1]?.trim() ?? file
  md = md.replace(/^# .+$/m, '')
  const dateLine = md.match(/^\*\*(?:Effective|Last updated):\*\*.*$/m)?.[0] ?? ''
  md = md.replace(dateLine, '')
  const dates = dateLine.replace(/\*\*/g, '').trim()

  // A trailing horizontal rule left behind by a removed comment.
  md = md.replace(/\n-{3,}\s*$/, '\n').trim() + '\n'
  return { title, dates, markdown: md }
}
