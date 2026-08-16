/**
 * Decompress the fontsource woff2 faces to ttf, into a gitignored temp dir.
 *
 * Only make-og.py needs this. Pillow renders the social card and its FreeType
 * build reads ttf but not woff2, so the two faces the card sets type in have
 * to be unwrapped first. Nothing at build or run time touches these files —
 * the site itself loads the woff2 directly, as it should.
 */
import { decompress } from 'wawoff2'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const modules = resolve(root, 'node_modules/@fontsource-variable')
const out = resolve(root, '.tmp-fonts')

const faces = [
  ['space-grotesk/files/space-grotesk-latin-wght-normal.woff2', 'SpaceGrotesk.ttf'],
  ['inter/files/inter-latin-wght-normal.woff2', 'Inter.ttf'],
]

mkdirSync(out, { recursive: true })

for (const [source, name] of faces) {
  const ttf = await decompress(readFileSync(resolve(modules, source)))
  writeFileSync(resolve(out, name), Buffer.from(ttf))
  console.log(`${name}  ${(ttf.length / 1024).toFixed(0)} kB`)
}
