import { Dialog } from '@base-ui/react/dialog'
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

type Scheme = { name: string; roles: Record<string, string> }
type PresetDescription = { entails: string; idealFor: string[]; tags: string[]; mood: string[]; photography: string; notFor: string }
type Preset = { id: string; name: string; summary: string; bestFor: string; description: PresetDescription | null; fonts: string[]; radius: unknown; schemes: Scheme[] }
type Variant = { key: string; label: string; status: 'certified' | 'draft'; lineage: string[]; note: string | null; options: Record<string, string> }
type Axis = { label: string; values: string[]; default: string; aliases: Record<string, string[]> }
type Spec = { id: string; kind: 'section' | 'component'; label: string; job: string[]; usedBy: string[]; combinations: number; axes: Record<string, Axis>; rules: string[]; variants: Variant[] }
type SitePage = { id: string; kind: string; title: string; path: string; label: string; guide: string }
type Site = { id: string; label: string; business: string; summary: string; idealFor: string[]; preset: string; pages: SitePage[] }
type Catalog = { source: { storage: 'files' | 's3'; where: string; version?: string }; presets: Preset[]; specs: Spec[]; pages: { id: string; label: string; sections: number }[]; sites: Site[] }
/** What the preview sheet is showing: the query it asks the server for (at `path`, default /preview), plus words about it. */
type Shown = { title: string; query: Record<string, string>; path?: string; details?: ReactNode }
type Proposal = {
  id: string; label: string; extends?: string; extendsLabel?: string; section?: string; shop?: string; request?: string
  status: 'pending' | 'approved' | 'rejected'; createdAt: string; reason?: string; approvedAs?: { spec: string; variant: string }
  slots: Record<string, { min: number; max: number }>; guide?: { use: string; images?: string; scheme?: string }; layouts: string[]
}

const TABS = [
  { id: 'section', label: 'Sections', path: 'sections' },
  { id: 'component', label: 'Components', path: 'components' },
  { id: 'preset', label: 'Style presets', path: 'presets' },
  { id: 'site', label: 'Site templates', path: 'sites' },
  { id: 'page', label: 'Page templates', path: 'pages' },
  { id: 'proposal', label: 'Proposals', path: 'proposals' },
] as const
type Tab = (typeof TABS)[number]['id']

/**
 * Where the studio is, read from and written to the address bar, so every part
 * has its own link and Back works: /studio/sections, /studio/sections/hero_banner,
 * /studio/sites/cafe, /studio/proposals… plus ?q= for the search box.
 */
type Route = { tab: Tab; id: string | null; q: string }

function readRoute(): Route {
  const parts = window.location.pathname.replace(/^\/studio\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  const tab = TABS.find((t) => t.path === parts[0])?.id ?? 'section'
  return { tab, id: parts[1] ?? null, q: new URLSearchParams(window.location.search).get('q') ?? '' }
}

function routeHref(route: Route): string {
  const path = TABS.find((t) => t.id === route.tab)!.path
  const query = route.q ? `?${new URLSearchParams({ q: route.q })}` : ''
  return `/studio/${path}${route.id ? `/${encodeURIComponent(route.id)}` : ''}${query}`
}

/** Every word typed must appear somewhere in the row's text, in any order and case. */
function matches(q: string, ...texts: (string | null | undefined)[]): boolean {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return true
  const text = texts.filter(Boolean).join(' ').toLowerCase()
  return words.every((word) => text.includes(word))
}

const PAGE_SIZE = 10

function Table<T>({ rows, columns, onOpen }: { rows: T[]; columns: [string, (row: T) => ReactNode][]; onOpen: (row: T) => void }) {
  const [page, setPage] = useState(0)
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const at = Math.min(page, pages - 1)
  return (
    <>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted text-muted-foreground">
            <tr>{columns.map(([name]) => <th key={name} className="px-4 py-2.5 font-medium">{name}</th>)}</tr>
          </thead>
          <tbody>
            {rows.slice(at * PAGE_SIZE, (at + 1) * PAGE_SIZE).map((row, index) => (
              <tr key={index} className="cursor-pointer border-t border-border hover:bg-muted/50" onClick={() => onOpen(row)}>
                {columns.map(([name, cell], i) => (
                  <td key={name} className="px-4 py-3 align-top">
                    {i === 0 ? <button type="button" className="text-left font-medium underline-offset-4 hover:underline">{cell(row)}</button> : cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
        <span>{rows.length} total · page {at + 1} of {pages}</span>
        <span className="flex gap-2">
          <Button variant="outline" size="sm" disabled={at === 0} onClick={() => setPage(at - 1)}>Previous</Button>
          <Button variant="outline" size="sm" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>Next</Button>
        </span>
      </div>
    </>
  )
}

function Swatches({ scheme }: { scheme: Scheme }) {
  return (
    <span className="inline-flex overflow-hidden rounded border border-border" title={scheme.name}>
      {[...new Set(Object.values(scheme.roles))].slice(0, 4).map((color) => <i key={color} className="block h-5 w-3.5" style={{ background: color }} />)}
    </span>
  )
}

function Preview({ shown, presets, preset, setPreset, onClose }: { shown: Shown | null; presets: Preset[]; preset: string; setPreset: (id: string) => void; onClose: () => void }) {
  const [phone, setPhone] = useState(false)
  const src = shown ? `/studio-api${shown.path ?? '/preview'}?${new URLSearchParams({ ...shown.query, preset })}` : ''
  return (
    <Dialog.Root open={shown !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-border bg-background text-foreground lg:w-[80vw]">
          <header className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
            <Dialog.Title className="mr-auto font-semibold">{shown?.title}</Dialog.Title>
            <label className="flex items-center gap-2 text-sm">
              Preset
              <select className="rounded-md border border-input bg-background px-2 py-1" value={preset} onChange={(e) => setPreset(e.target.value)}>
                {presets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <Button variant={phone ? 'outline' : 'default'} size="sm" aria-pressed={!phone} onClick={() => setPhone(false)}>Desktop</Button>
            <Button variant={phone ? 'default' : 'outline'} size="sm" aria-pressed={phone} onClick={() => setPhone(true)}>Phone</Button>
            <Dialog.Close render={<Button variant="ghost" size="sm" />}>Close</Dialog.Close>
          </header>
          {shown?.details && <div className="border-b border-border px-4 py-2 text-xs text-muted-foreground">{shown.details}</div>}
          <div className="min-h-0 flex-1 bg-muted p-3">
            {shown && <iframe key={src} title={shown.title} src={src} sandbox="allow-scripts allow-same-origin" className="mx-auto block h-full rounded-md border border-border bg-white" style={{ width: phone ? 390 : '100%' }} />}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** The page of a site a path leads to, for marking the current tab: the same rules as engine/sites.ts, roughly. */
function pageAt(site: Site, path: string): SitePage | undefined {
  const bare = (path.split(/[?#]/)[0] ?? '/').replace(/\/+$/, '') || '/'
  return site.pages.find((page) => page.path === bare)
    ?? (bare.startsWith('/products/') ? site.pages.find((page) => page.kind === 'product') : undefined)
    ?? (/^\/(collections|categories)\//.test(bare) ? site.pages.find((page) => page.kind === 'shop') : undefined)
}

/**
 * A whole site template, page by page: the site's header and footer around
 * each page. Links in the page move between the template's pages, as a
 * visitor would; the preset can be changed to see the same site in another look.
 */
function SiteView({ site, presets, onClose }: { site: Site | null; presets: Preset[]; onClose: () => void }) {
  const [history, setHistory] = useState<string[]>(['/'])
  const [preset, setPreset] = useState('')
  const [phone, setPhone] = useState(false)
  useEffect(() => { setHistory(['/']); setPreset(site?.preset ?? '') }, [site?.id])
  useEffect(() => {
    const follow = (event: MessageEvent) => {
      const to = (event.data as { dukafiSitePath?: unknown } | null)?.dukafiSitePath
      if (typeof to === 'string' && to.startsWith('/')) setHistory((stack) => [...stack, to])
    }
    window.addEventListener('message', follow)
    return () => window.removeEventListener('message', follow)
  }, [])
  const path = history[history.length - 1] ?? '/'
  const current = site ? pageAt(site, path) : undefined
  const [bare, hash] = path.split('#')
  const src = site ? `/studio-api/preview?${new URLSearchParams({ site: site.id, path: bare ?? '/', preset: preset || site.preset })}${hash ? `#${hash}` : ''}` : ''
  const go = (to: string) => setHistory((stack) => [...stack, to])
  return (
    <Dialog.Root open={site !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Popup className="fixed inset-0 z-50 flex flex-col bg-background text-foreground">
          <header className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
            <Dialog.Title className="font-semibold">{site?.label}</Dialog.Title>
            <Button variant="ghost" size="sm" disabled={history.length < 2} onClick={() => setHistory((stack) => stack.slice(0, -1))}>← Back</Button>
            <nav className="mr-auto flex flex-wrap gap-1" aria-label="Pages">
              {site?.pages.map((page) => (
                <Button key={page.id} size="sm" variant={current?.id === page.id ? 'default' : 'outline'} aria-current={current?.id === page.id ? 'page' : undefined} onClick={() => go(page.path)}>{page.title}</Button>
              ))}
            </nav>
            <label className="flex items-center gap-2 text-sm">
              Preset
              <select className="rounded-md border border-input bg-background px-2 py-1" value={preset} onChange={(e) => setPreset(e.target.value)}>
                {presets.map((p) => <option key={p.id} value={p.id}>{p.name}{p.id === site?.preset ? ' (template)' : ''}</option>)}
              </select>
            </label>
            <Button variant={phone ? 'outline' : 'default'} size="sm" aria-pressed={!phone} onClick={() => setPhone(false)}>Desktop</Button>
            <Button variant={phone ? 'default' : 'outline'} size="sm" aria-pressed={phone} onClick={() => setPhone(true)}>Phone</Button>
            <Dialog.Close render={<Button variant="ghost" size="sm" />}>Close</Dialog.Close>
          </header>
          <div className="border-b border-border px-4 py-2 text-xs text-muted-foreground">
            <code>{path}</code>
            {current ? <> · {current.label} (<code>{current.id}</code>, kind <b>{current.kind}</b>): {current.guide}</> : ' · no page of this template answers here'}
          </div>
          <div className="min-h-0 flex-1 bg-muted p-3">
            {site && <iframe key={src} title={`${site.label}: ${path}`} src={src} sandbox="allow-scripts allow-same-origin" className="mx-auto block h-full rounded-md border border-border bg-white" style={{ width: phone ? 390 : '100%' }} />}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

async function post(path: string, body: unknown): Promise<Catalog> {
  const response = await fetch(`/studio-api${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  const answer = await response.json().catch(() => ({ message: `failed (${response.status})` }))
  if (!response.ok) throw new Error(answer.message)
  return answer
}

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').replace(/^[^a-z]+/, '')
const fieldClass = 'w-full rounded-md border border-input bg-background px-3 py-2 text-sm'

/** Create a variation from an existing one: change options or describe the change, preview it, save it as a draft. */
function NewVariant({ spec, from, presets, preset, setPreset, onClose, onSaved }: {
  spec: Spec; from: Variant | null; presets: Preset[]; preset: string; setPreset: (id: string) => void; onClose: () => void; onSaved: (catalog: Catalog) => void
}) {
  const [options, setOptions] = useState<Record<string, string>>({})
  const [label, setLabel] = useState('')
  const [key, setKey] = useState('')
  const [keyEdited, setKeyEdited] = useState(false)
  const [note, setNote] = useState('')
  const [say, setSay] = useState('')
  const [phone, setPhone] = useState(false)
  const [html, setHtml] = useState('')
  const [problem, setProblem] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!from) return
    setOptions(from.options); setLabel(''); setKey(''); setKeyEdited(false); setNote(''); setSay(''); setError('')
  }, [from])

  // Only the options that differ from the starting variant are sent, the way the variant will be stored.
  const changes = from ? Object.fromEntries(Object.entries(options).filter(([axis, value]) => from.options[axis] !== value)) : {}
  const twin = spec.variants.find((v) => Object.entries(options).every(([axis, value]) => v.options[axis] === value))

  useEffect(() => {
    if (!from) return
    const query = new URLSearchParams({ spec: spec.id, variant: from.key, preset, axes: JSON.stringify(changes) })
    const timer = setTimeout(() => {
      fetch(`/studio-api/preview?${query}`).then(async (response) => {
        const text = await response.text()
        if (response.ok) { setHtml(text); setProblem('') } else setProblem(text)
      }, () => setProblem('The studio server is not answering.'))
    }, 250)
    return () => clearTimeout(timer)
  }, [from, preset, JSON.stringify(changes)])

  async function applyWords() {
    setError('')
    const response = await fetch(`/studio-api/phrase?${new URLSearchParams({ spec: spec.id, say })}`)
    const answer = await response.json()
    if (!response.ok) return setError(answer.message)
    setOptions((current) => ({ ...current, ...answer.axes }))
    if (!note) setNote(say)
  }

  async function save() {
    if (!from) return
    setSaving(true); setError('')
    try {
      onSaved(await post('/variant/create', { spec: spec.id, from: from.key, key, label, note, axes: changes }))
    } catch (failure) { setError((failure as Error).message) } finally { setSaving(false) }
  }

  const canSave = !!key && !twin && !problem && !saving
  return (
    <Dialog.Root open={from !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-border bg-background text-foreground lg:w-[90vw]">
          <header className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
            <Dialog.Title className="mr-auto font-semibold">New {spec.label.toLowerCase()} variant from “{from?.label}”</Dialog.Title>
            <select aria-label="Preset" className="rounded-md border border-input bg-background px-2 py-1 text-sm" value={preset} onChange={(e) => setPreset(e.target.value)}>
              {presets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <Button variant={phone ? 'outline' : 'default'} size="sm" onClick={() => setPhone(false)}>Desktop</Button>
            <Button variant={phone ? 'default' : 'outline'} size="sm" onClick={() => setPhone(true)}>Phone</Button>
            <Dialog.Close render={<Button variant="ghost" size="sm" />}>Cancel</Dialog.Close>
          </header>
          <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
            <div className="flex flex-col gap-4 overflow-y-auto border-border p-4 lg:w-80 lg:border-r">
              <label className="text-sm">Name
                <input className={`${fieldClass} mt-1`} value={label} onChange={(e) => { setLabel(e.target.value); if (!keyEdited) setKey(slug(e.target.value)) }} placeholder="Calm carousel" />
              </label>
              <label className="text-sm">Key
                <input className={`${fieldClass} mt-1 font-mono`} value={key} onChange={(e) => { setKey(e.target.value); setKeyEdited(true) }} placeholder="calm-carousel" />
              </label>
              <div className="text-sm">Describe the change
                <div className="mt-1 flex gap-2">
                  <input className={fieldClass} value={say} onChange={(e) => setSay(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && say && applyWords()} placeholder="three per row" />
                  <Button variant="outline" disabled={!say} onClick={applyWords}>Apply</Button>
                </div>
              </div>
              {Object.entries(spec.axes).map(([name, axis]) => (
                <label key={name} className="text-sm">
                  {axis.label} {from && from.options[name] !== options[name] && <span className="text-xs text-brand">changed</span>}
                  <select className={`${fieldClass} mt-1`} value={options[name] ?? axis.default} onChange={(e) => setOptions({ ...options, [name]: e.target.value })}>
                    {axis.values.map((value) => <option key={value} value={value}>{value}</option>)}
                  </select>
                </label>
              ))}
              <label className="text-sm">Note
                <textarea className={`${fieldClass} mt-1`} rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Why this variant exists" />
              </label>
              {twin && <p className="text-sm text-muted-foreground">These options are the same as “{twin.label}”. Change at least one.</p>}
              {problem && <p role="alert" className="text-sm text-destructive">{problem}</p>}
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button disabled={!canSave} onClick={save}>{saving ? 'Checking…' : 'Save as draft'}</Button>
              <p className="text-xs text-muted-foreground">Saving runs the gate on this spec and on everything that uses it. Drafts are not offered to the AI until certified.</p>
            </div>
            <div className="min-h-[60vh] flex-1 bg-muted p-3">
              <iframe title="Preview" srcDoc={html} sandbox="allow-scripts allow-same-origin" className="mx-auto block h-full rounded-md border border-border bg-white" style={{ width: phone ? 390 : '100%' }} />
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

type Finding = { spec: string; rule: string; detail: string }

/** Edit a spec's document and template. Check runs the gate and previews; Save runs the gate again and writes the files. */
function EditSpec({ spec, open, presets, preset, setPreset, onClose, onSaved }: {
  spec: Spec; open: boolean; presets: Preset[]; preset: string; setPreset: (id: string) => void; onClose: () => void; onSaved: (catalog: Catalog) => void
}) {
  const [source, setSource] = useState<{ json: string; template: string } | null>(null)
  const [file, setFile] = useState<'template' | 'json'>('template')
  const [variant, setVariant] = useState('')
  const [phone, setPhone] = useState(false)
  const [result, setResult] = useState<{ findings: Finding[]; html: string; problem: string } | null>(null)
  const [checked, setChecked] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setSource(null); setResult(null); setChecked(''); setError(''); setVariant(spec.variants[0]?.key ?? '')
    fetch('/studio-api/spec/source', { method: 'POST', body: JSON.stringify({ id: spec.id }) })
      .then((r) => r.json()).then(setSource, () => setError('Could not read the files.'))
  }, [open, spec.id])

  const current = source ? JSON.stringify(source) : ''
  async function check() {
    if (!source) return
    setBusy(true); setError('')
    try {
      const response = await fetch('/studio-api/spec/check', { method: 'POST', body: JSON.stringify({ id: spec.id, ...source, variant, preset }) })
      const answer = await response.json()
      if (!response.ok) { setResult(null); setError(answer.message); return }
      setResult(answer); setChecked(answer.findings.length === 0 ? current : '')
    } finally { setBusy(false) }
  }
  useEffect(() => { if (source && result) check() }, [variant, preset])

  async function save() {
    setBusy(true); setError('')
    try { onSaved(await post('/spec/save', { id: spec.id, ...source })) } catch (failure) { setError((failure as Error).message) } finally { setBusy(false) }
  }

  return (
    <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-border bg-background text-foreground lg:w-[95vw]">
          <header className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
            <Dialog.Title className="mr-auto font-semibold">Edit {spec.label} <code className="ml-1 text-xs font-normal text-muted-foreground">{spec.id}</code></Dialog.Title>
            <select aria-label="Variant to preview" className="rounded-md border border-input bg-background px-2 py-1 text-sm" value={variant} onChange={(e) => setVariant(e.target.value)}>
              {spec.variants.map((v) => <option key={v.key} value={v.key}>{v.label}</option>)}
            </select>
            <select aria-label="Preset" className="rounded-md border border-input bg-background px-2 py-1 text-sm" value={preset} onChange={(e) => setPreset(e.target.value)}>
              {presets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <Button variant={phone ? 'outline' : 'default'} size="sm" onClick={() => setPhone(false)}>Desktop</Button>
            <Button variant={phone ? 'default' : 'outline'} size="sm" onClick={() => setPhone(true)}>Phone</Button>
            <Dialog.Close render={<Button variant="ghost" size="sm" />}>Close</Dialog.Close>
          </header>
          <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
            <div className="flex min-h-[50vh] flex-col border-border lg:w-1/2 lg:border-r">
              <div className="flex items-center gap-2 border-b border-border px-3 py-2">
                <Button variant={file === 'template' ? 'default' : 'outline'} size="sm" onClick={() => setFile('template')}>template.liquid</Button>
                <Button variant={file === 'json' ? 'default' : 'outline'} size="sm" onClick={() => setFile('json')}>spec.json</Button>
                <span className="ml-auto flex gap-2">
                  <Button variant="outline" size="sm" disabled={!source || busy} onClick={check}>{busy ? 'Checking…' : 'Check and preview'}</Button>
                  <Button size="sm" disabled={!source || busy || checked !== current} onClick={save} title={checked !== current ? 'Check the current text first' : undefined}>Save</Button>
                </span>
              </div>
              {source ? (
                <textarea
                  aria-label={file === 'template' ? 'template.liquid' : 'spec.json'}
                  spellCheck={false}
                  className="min-h-0 flex-1 resize-none bg-background p-3 font-mono text-xs leading-relaxed outline-none"
                  value={file === 'template' ? source.template : source.json}
                  onChange={(e) => setSource({ ...source, [file]: e.target.value })}
                  onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') check() }}
                />
              ) : <p className="p-3 text-sm text-muted-foreground">Loading…</p>}
              <div className="max-h-48 overflow-y-auto border-t border-border px-3 py-2 text-sm">
                {error && <p role="alert" className="text-destructive">{error}</p>}
                {result?.problem && <p role="alert" className="text-destructive">{result.problem}</p>}
                {result && result.findings.length === 0 && !result.problem && <p className="text-muted-foreground">Passes the gate{checked === current ? '. Ready to save.' : ', but the text changed since. Check again.'}</p>}
                {result && result.findings.length > 0 && (
                  <ul className="list-disc pl-5 text-destructive">
                    {result.findings.slice(0, 30).map((f, i) => <li key={i}><code className="text-xs">{f.spec} · {f.rule}</code> {f.detail}</li>)}
                  </ul>
                )}
                {!result && !error && <p className="text-muted-foreground">Edit, then Check and preview (Ctrl+Enter). Save is enabled once the current text passes the gate.</p>}
              </div>
            </div>
            <div className="min-h-[50vh] flex-1 bg-muted p-3">
              <iframe title="Preview" srcDoc={result?.html ?? ''} sandbox="allow-scripts allow-same-origin" className="mx-auto block h-full rounded-md border border-border bg-white" style={{ width: phone ? 390 : '100%' }} />
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/** A new section or component starts as a copy of an existing one, with every variant a draft. */
function NewSpec({ kind, specs, onClose, onCreated }: { kind: Spec['kind'] | null; specs: Spec[]; onClose: () => void; onCreated: (id: string, catalog: Catalog) => void }) {
  const [label, setLabel] = useState('')
  const [id, setId] = useState('')
  const [from, setFrom] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const choices = specs.filter((s) => s.kind === kind)
  useEffect(() => { setLabel(''); setId(''); setError(''); setFrom(choices[0]?.id ?? '') }, [kind])

  async function create() {
    setBusy(true); setError('')
    try {
      const answer = await post('/spec/create', { id, label, from }) as unknown as { id: string; catalog: Catalog }
      onCreated(answer.id, answer.catalog)
    } catch (failure) { setError((failure as Error).message) } finally { setBusy(false) }
  }

  return (
    <Dialog.Root open={kind !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col gap-4 overflow-y-auto border-l border-border bg-background p-5 text-foreground">
          <Dialog.Title className="font-semibold">New {kind}</Dialog.Title>
          <label className="text-sm">Name
            <input className={`${fieldClass} mt-1`} value={label} onChange={(e) => { setLabel(e.target.value); setId(slug(e.target.value).replace(/-/g, '_')) }} placeholder="FAQ list" />
          </label>
          <label className="text-sm">Id
            <input className={`${fieldClass} mt-1 font-mono`} value={id} onChange={(e) => setId(e.target.value)} placeholder="faq_list" />
          </label>
          <label className="text-sm">Start from
            <select className={`${fieldClass} mt-1`} value={from} onChange={(e) => setFrom(e.target.value)}>
              {choices.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
          <p className="text-xs text-muted-foreground">It starts as a copy, with every variant a draft, so nothing reaches the AI until you certify a variant. Then change its template and options in the editor.</p>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex gap-2">
            <Button disabled={!id || !from || busy} onClick={create}>{busy ? 'Checking…' : 'Create'}</Button>
            <Dialog.Close render={<Button variant="outline" />}>Cancel</Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

/**
 * Designs a shop's AI made because the library had nothing that fitted. The
 * shop already uses its own; approving one adds it to the library for every
 * shop, as a new layout of the section it extends or as a new section.
 */
function Proposals({ onShow, onApproved }: { onShow: (shown: Shown) => void; onApproved: (catalog: Catalog) => void }) {
  const [list, setList] = useState<Proposal[] | null>(null)
  const [error, setError] = useState('')
  const [deciding, setDeciding] = useState<Proposal | null>(null)
  const [verdict, setVerdict] = useState<'approve' | 'reject'>('approve')
  const [key, setKey] = useState('')
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  async function load() {
    setError('')
    try {
      const response = await fetch('/studio-api/proposals')
      const answer = await response.json()
      if (!response.ok) throw new Error(answer.message)
      setList(answer.proposals)
    } catch (failure) { setError((failure as Error).message || 'The studio server is not answering.') }
  }
  useEffect(() => { load() }, [])

  function open(entry: Proposal, how: 'approve' | 'reject') {
    setDeciding(entry); setVerdict(how); setProblem(''); setReason('')
    setKey(entry.extends ? slug(entry.label) : (entry.section ?? slug(entry.label).replace(/-/g, '_')))
  }

  async function decide() {
    if (!deciding) return
    setBusy(true); setProblem('')
    try {
      const body = verdict === 'reject'
        ? { id: deciding.id, reason }
        : { id: deciding.id, as: deciding.extends ? 'layout' : 'section', key }
      const answer = await post(`/proposal/${verdict}`, body) as unknown as { catalog: Catalog }
      onApproved(answer.catalog)
      setDeciding(null)
      await load()
    } catch (failure) { setProblem((failure as Error).message) } finally { setBusy(false) }
  }

  if (error) return <p role="alert" className="text-sm text-destructive">{error}</p>
  if (!list) return <p className="text-sm text-muted-foreground">Loading…</p>
  const pending = list.filter((entry) => entry.status === 'pending')
  return (
    <>
      <p className="mb-3 text-sm text-muted-foreground">
        {pending.length} waiting for review. Each shop already uses its own design; approving one adds it to the library for every shop.
        <button type="button" className="ml-3 underline underline-offset-4" onClick={load}>Refresh</button>
      </p>
      <Table
        rows={list}
        onOpen={(entry) => onShow({
          title: `Proposal · ${entry.label}`,
          path: '/proposal/preview',
          query: { id: entry.id },
          details: <>{entry.request && <>Asked for: “{entry.request}” · </>}Use: {entry.guide?.use}{entry.guide?.images && <> · Photos: {entry.guide.images}</>} · Slots: {Object.keys(entry.slots).join(', ')}</>,
        })}
        columns={[
          ['Design', (entry) => entry.label],
          ['Kind', (entry) => entry.extends ? `New look for ${entry.extendsLabel ?? entry.extends}` : `New section ${entry.section ?? ''}`],
          ['Shop', (entry) => entry.shop ?? '—'],
          ['Made', (entry) => new Date(entry.createdAt).toLocaleDateString()],
          ['Status', (entry) => entry.status === 'approved' && entry.approvedAs ? `approved as ${entry.approvedAs.spec} · ${entry.approvedAs.variant}` : entry.status === 'rejected' ? `rejected${entry.reason ? `: ${entry.reason}` : ''}` : 'pending'],
          ['', (entry) => entry.status === 'pending' && (
            <span className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
              <Button size="sm" onClick={() => open(entry, 'approve')}>Approve</Button>
              <Button variant="ghost" size="sm" onClick={() => open(entry, 'reject')}>Reject</Button>
            </span>
          )],
        ]}
      />
      <Dialog.Root open={deciding !== null} onOpenChange={(next) => !next && setDeciding(null)}>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/40" />
          <Dialog.Popup className="fixed left-1/2 top-1/2 z-50 w-[min(32rem,92vw)] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-background p-5 text-foreground">
            <Dialog.Title className="mb-3 font-semibold">{verdict === 'approve' ? 'Add to the library' : 'Reject'}: {deciding?.label}</Dialog.Title>
            {verdict === 'approve' && deciding?.extends && (
              <label className="mb-3 block text-sm">
                Layout name in {deciding.extendsLabel ?? deciding.extends} (lowercase, hyphens)
                <input className={`${fieldClass} mt-1`} value={key} onChange={(e) => setKey(e.target.value)} />
                <span className="mt-1 block text-xs text-muted-foreground">It becomes a certified variant of that section. Taken: {deciding.layouts.join(', ')}</span>
              </label>
            )}
            {verdict === 'approve' && !deciding?.extends && (
              <label className="mb-3 block text-sm">
                Section id (lowercase words joined by underscores)
                <input className={`${fieldClass} mt-1`} value={key} onChange={(e) => setKey(e.target.value)} />
                <span className="mt-1 block text-xs text-muted-foreground">It becomes a new section with this design as its certified default.</span>
              </label>
            )}
            {verdict === 'reject' && (
              <label className="mb-3 block text-sm">
                Why (kept with the proposal)
                <textarea className={`${fieldClass} mt-1`} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} />
              </label>
            )}
            {problem && <p role="alert" className="mb-3 text-sm text-destructive">{problem}</p>}
            <div className="flex justify-end gap-2">
              <Dialog.Close render={<Button variant="ghost" />}>Cancel</Dialog.Close>
              <Button disabled={busy || (verdict === 'approve' && !key)} onClick={decide}>{busy ? 'Saving…' : verdict === 'approve' ? 'Approve' : 'Reject'}</Button>
            </div>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}

export default function Studio() {
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [error, setError] = useState('')
  const [route, setRoute] = useState<Route>(readRoute)
  const { tab, q } = route
  const [preset, setPreset] = useState('atelier')
  const [shown, setShown] = useState<Shown | null>(null)
  const [from, setFrom] = useState<Variant | null>(null)
  const [notice, setNotice] = useState('')
  const [editing, setEditing] = useState(false)
  const [creating, setCreating] = useState<Spec['kind'] | null>(null)

  useEffect(() => {
    const onPop = () => setRoute(readRoute())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  /** Go somewhere: a new history entry, or with replace (typing in the search box) the same one. */
  function go(next: Partial<Route>, replace = false) {
    const target = { ...route, ...next }
    const href = routeHref(target)
    if (href !== window.location.pathname + window.location.search) {
      window.history[replace ? 'replaceState' : 'pushState'](null, '', href)
    }
    setRoute(target)
  }
  const setSpecId = (id: string | null) => go({ id, q: '' })

  useEffect(() => {
    fetch('/studio-api/catalog')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setCatalog, () => setError('The studio server is not answering. Run "bun run studio" in dukafi-design, then reload.'))
  }, [])

  if (error) return <p role="alert" className="text-sm text-destructive">{error}</p>
  if (!catalog) return <p className="text-sm text-muted-foreground">Loading…</p>
  const spec = tab === 'section' || tab === 'component' ? catalog.specs.find((s) => s.id === route.id && s.kind === tab) : undefined
  const viewing = tab === 'site' ? catalog.sites.find((s) => s.id === route.id) ?? null : null
  const listing = !route.id && tab !== 'proposal'

  async function setStatus(variant: Variant, status: Variant['status']) {
    if (!spec) return
    try {
      setCatalog(await post('/variant/status', { spec: spec.id, key: variant.key, status }))
      setNotice(`“${variant.label}” is now ${status === 'certified' ? 'certified and offered to the AI' : 'a draft'}.`)
    } catch (failure) { setNotice((failure as Error).message) }
  }

  const searchBox = (
        <input
          type="search"
          value={q}
          onChange={(e) => go({ q: e.target.value }, true)}
          placeholder={spec ? `Search ${spec.label} variants: name, key, status, note, options…`
            : `Search ${TABS.find((t) => t.id === tab)!.label.toLowerCase()}: name, id, job, variant…`}
          aria-label="Search"
          className="mb-4 w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
        />
  )

  return (
    <>
      <p className="mb-4 text-xs text-muted-foreground">
        Reading and saving {catalog.source.storage === 's3' ? 'in the bucket' : 'local files'}: <code>{catalog.source.where}</code>
        {catalog.source.version && <> · version <code>{catalog.source.version}</code></>}
      </p>
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Button key={t.id} variant={tab === t.id ? 'default' : 'outline'} aria-pressed={tab === t.id}
            nativeButton={false} render={<a href={routeHref({ tab: t.id, id: null, q: '' })} />}
            onClick={(e: MouseEvent) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go({ tab: t.id, id: null, q: '' }) }}>{t.label}</Button>
        ))}
      </div>

      {listing && searchBox}

      {(tab === 'section' || tab === 'component') && !spec && (
        <div className="mb-3 flex justify-end">
          <Button variant="outline" onClick={() => setCreating(tab)}>New {tab}</Button>
        </div>
      )}
      {(tab === 'section' || tab === 'component') && !spec && (
        <Table
          key={`${tab}:${q}`}
          rows={catalog.specs.filter((s) => s.kind === tab && matches(q, s.id, s.label, s.job.join(' '), s.usedBy.join(' '),
            ...s.variants.flatMap((v) => [v.key, v.label, v.note])))}
          onOpen={(s) => setSpecId(s.id)}
          columns={[
            ['Name', (s) => s.label],
            ['Job', (s) => s.job.join(', ')],
            ['Variants', (s) => s.variants.length],
            ['Valid combinations', (s) => s.combinations],
            ['Used by', (s) => s.usedBy.join(', ') || '—'],
          ]}
        />
      )}

      {spec && (
        <>
          <p className="mb-3 text-sm">
            <button type="button" className="underline underline-offset-4" onClick={() => setSpecId(null)}>← Back</button>
            <span className="ml-3 font-semibold">{spec.label}</span>
            <Button variant="outline" size="sm" className="ml-4" onClick={() => setEditing(true)}>Edit template and options</Button>
          </p>
          {notice && <p role="status" className="mb-3 rounded-md border border-border bg-muted px-3 py-2 text-sm">{notice}</p>}
          {searchBox}
          <Table
            key={`${spec.id}:${q}`}
            rows={spec.variants.filter((v) => matches(q, v.key, v.label, v.status, v.note, v.lineage.join(' '),
              ...Object.entries(v.options).map(([k, value]) => `${k} ${value}`)))}
            onOpen={(v) => setShown({
              title: `${spec.label} · ${v.label}`,
              query: { spec: spec.id, variant: v.key },
              details: Object.entries(v.options).map(([k, value]) => `${k}: ${value}`).join('  ·  '),
            })}
            columns={[
              ['Variant', (v) => v.label],
              ['Key', (v) => <code className="text-xs">{v.key}</code>],
              ['Status', (v) => v.status],
              ['Made from', (v) => v.lineage.join(' ← ') || '—'],
              ['Note', (v) => v.note ?? '—'],
              ['', (v) => (
                <span className="flex justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                  <Button variant="outline" size="sm" onClick={() => { setNotice(''); setFrom(v) }}>New from this</Button>
                  <Button variant="ghost" size="sm" onClick={() => setStatus(v, v.status === 'certified' ? 'draft' : 'certified')}>
                    {v.status === 'certified' ? 'Move to draft' : 'Certify'}
                  </Button>
                </span>
              )],
            ]}
          />
        </>
      )}

      {tab === 'preset' && (
        <Table
          key={`preset:${q}`}
          rows={catalog.presets.filter((p) => matches(q, p.id, p.name, p.summary, p.bestFor, p.fonts.join(' '),
            p.description?.entails, p.description?.idealFor.join(' '), p.description?.tags.join(' '), p.description?.mood.join(' ')))}
          onOpen={(p) => {
            setPreset(p.id)
            setShown({
              title: `${p.name} preset`,
              query: { page: catalog.pages[0]?.id ?? 'home' },
              details: p.description
                ? <span className="block space-y-1">
                    <span className="block">{p.description.entails}</span>
                    <span className="block"><b>Best for:</b> {p.description.idealFor.join(', ')}</span>
                    <span className="block"><b>Photos:</b> {p.description.photography}</span>
                    <span className="block"><b>Not for:</b> {p.description.notFor}</span>
                  </span>
                : `${p.fonts.join(' + ')} · best for ${p.bestFor}`,
            })
          }}
          columns={[
            ['Preset', (p) => p.name],
            ['Look', (p) => p.summary],
            ['Best for', (p) => p.description?.idealFor.slice(0, 3).join(', ') ?? p.bestFor],
            ['Mood', (p) => p.description?.mood.join(', ') ?? '—'],
            ['Fonts', (p) => p.fonts.join(', ')],
            ['Schemes', (p) => <span className="flex gap-1.5">{p.schemes.map((s) => <Swatches key={s.name} scheme={s} />)}</span>],
          ]}
        />
      )}

      {tab === 'site' && (
        <Table
          key={`site:${q}`}
          rows={(catalog.sites ?? []).filter((s) => matches(q, s.id, s.label, s.business, s.summary, s.idealFor.join(' '),
            ...s.pages.map((page) => page.title)))}
          onOpen={(s) => go({ id: s.id })}
          columns={[
            ['Template', (s) => s.label],
            ['For', (s) => s.idealFor.slice(0, 3).join(', ')],
            ['Preset', (s) => catalog.presets.find((p) => p.id === s.preset)?.name ?? s.preset],
            ['Pages', (s) => s.pages.map((page) => page.title).join(' · ')],
          ]}
        />
      )}

      {tab === 'proposal' && (
        <Proposals onShow={setShown} onApproved={(next) => { setCatalog(next); setNotice('') }} />
      )}

      {tab === 'page' && (
        <Table
          key={`page:${q}`}
          rows={catalog.pages.filter((p) => matches(q, p.id, p.label))}
          onOpen={(p) => setShown({ title: p.label, query: { page: p.id } })}
          columns={[['Page', (p) => p.label], ['Sections', (p) => p.sections]]}
        />
      )}

      {spec && (
        <NewVariant spec={spec} from={from} presets={catalog.presets} preset={preset} setPreset={setPreset} onClose={() => setFrom(null)}
          onSaved={(next) => { setCatalog(next); setNotice('Saved as a draft. It passed the gate.'); setFrom(null) }} />
      )}
      {spec && (
        <EditSpec spec={spec} open={editing} presets={catalog.presets} preset={preset} setPreset={setPreset} onClose={() => setEditing(false)}
          onSaved={(next) => { setCatalog(next); setNotice('Saved. It passed the gate.'); setEditing(false) }} />
      )}
      <NewSpec kind={creating} specs={catalog.specs} onClose={() => setCreating(null)}
        onCreated={(id, next) => { setCatalog(next); setCreating(null); setSpecId(id); setNotice('Created as a copy. Every variant is a draft.') }} />
      <Preview shown={shown} presets={catalog.presets} preset={preset} setPreset={setPreset} onClose={() => setShown(null)} />
      <SiteView site={viewing} presets={catalog.presets} onClose={() => go({ id: null })} />
    </>
  )
}
