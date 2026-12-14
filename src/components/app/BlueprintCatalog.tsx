import { useEffect, useState, type DragEvent } from 'react'
import { auth, blueprints, type Account, type SectionBlueprint } from '@/lib/registry'
import { Button, Empty, ErrorNote, Field, inputClass, Note, Spinner } from './ui'

export function BlueprintCatalog() {
  const [account, setAccount] = useState<Account | null>(null)
  const [rows, setRows] = useState<SectionBlueprint[]>([])
  const [selected, setSelected] = useState<SectionBlueprint | null>(null)
  const [files, setFiles] = useState<File[]>([])
  const [version, setVersion] = useState('1')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [message, setMessage] = useState('')

  async function reload() {
    const result = await blueprints.list()
    setRows(result.blueprints)
  }

  useEffect(() => {
    let live = true
    void (async () => {
      try {
        const who = await auth.me()
        if (!live) return
        if (!who) { window.location.href = '/account/login'; return }
        setAccount(who)
        if (!who.admin) return
        const result = await blueprints.list()
        if (live) setRows(result.blueprints)
      } catch (caught) { if (live) setError(caught) }
      finally { if (live) setLoading(false) }
    })()
    return () => { live = false }
  }, [])

  async function submit() {
    setBusy(true); setError(null); setMessage('')
    try {
      const form = new FormData()
      form.set('version', version.trim())
      for (const file of files) {
        if (/\.zip$/i.test(file.name)) form.set('archive', file)
        else if (/\.css$/i.test(file.name)) form.set('css', file)
        else if (/\.html?$/i.test(file.name)) form.append('html', file)
      }
      const result = await blueprints.import(form)
      setMessage(`Imported ${result.imported} section ${result.imported === 1 ? 'blueprint' : 'blueprints'} as source version ${result.version}.`)
      setFiles([])
      const input = document.getElementById('blueprint-files') as HTMLInputElement | null
      if (input) input.value = ''
      await reload()
    } catch (caught) { setError(caught) }
    finally { setBusy(false) }
  }

  async function openPreview(row: SectionBlueprint) {
    setError(null)
    try { setSelected((await blueprints.get(row.id)).blueprint) }
    catch (caught) { setError(caught) }
  }

  async function enableVersion() {
    setBusy(true); setError(null); setMessage('')
    try {
      const result = await blueprints.enableVersion(version.trim())
      setMessage(`Enabled ${result.enabled} blueprint ${result.enabled === 1 ? 'variant' : 'variants'} from version ${result.version} for AI page creation.`)
      await reload()
    } catch (caught) { setError(caught) }
    finally { setBusy(false) }
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    setFiles(Array.from(event.dataTransfer.files))
  }

  function safePreviewHtml(html: string): string {
    const parsed = new DOMParser().parseFromString(html, 'text/html')
    parsed.querySelectorAll('script,iframe,object,embed,base').forEach((node) => node.remove())
    for (const element of Array.from(parsed.querySelectorAll('*'))) {
      for (const attribute of Array.from(element.attributes)) {
        if (/^on/i.test(attribute.name) || (/^(href|src|xlink:href)$/i.test(attribute.name) && /^\s*javascript:/i.test(attribute.value))) {
          element.removeAttribute(attribute.name)
        }
      }
    }
    return parsed.body.innerHTML
  }

  if (loading) return <Spinner label="Loading blueprint catalog…" />
  if (!account) return <ErrorNote error={error} />
  if (!account.admin) return <p role="alert" className="text-sm text-destructive">This internal tool is available to Registry administrators only.</p>

  const preview = selected?.html
    ? `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: https:; style-src 'unsafe-inline' https:; script-src https://cdn.tailwindcss.com"><script src="https://cdn.tailwindcss.com"></script><style>${selected.css ?? ''}</style></head><body>${safePreviewHtml(selected.html)}</body></html>`
    : ''

  return (
    <div className="space-y-8">
      <Note>
        Imported wireframes stay private as source drafts. Enable a version for AI page creation to let Dukafi's assistant use its layouts; this does not publish them to the shop-facing Swap catalog.
      </Note>
      {Boolean(error) && <ErrorNote error={error} />}
      {message && <p role="status" className="rounded-md border border-brand/30 bg-accent px-4 py-3 text-sm">{message}</p>}

      <form onSubmit={(event) => { event.preventDefault(); void submit() }} className="space-y-5 rounded-lg border border-rule p-6">
        <div>
          <h2 className="font-heading text-xl font-bold">Import wireframe blueprints</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Select the golden HTML files, or a ZIP containing them and an optional <code>wireframe.css</code>. Name files <code>section_type-variant.html</code>, for example <code>hero_banner-left.html</code>. A plain <code>hero_banner.html</code> is imported as the default variant.
          </p>
        </div>
        <Field label="Source version" hint="Re-importing the same section and variant at this version updates that source record; a new version keeps the previous one.">
          <input className={inputClass} value={version} maxLength={32} required onChange={(event) => setVersion(event.currentTarget.value)} />
        </Field>
        <label
          htmlFor="blueprint-files"
          onDragOver={(event) => event.preventDefault()}
          onDrop={onDrop}
          className="block cursor-pointer rounded-md border border-dashed border-border px-5 py-8 text-center text-sm hover:bg-muted/40"
        >
          <span className="font-medium">Drop HTML files, wireframe.css, or a ZIP here</span>
          <span className="mt-1 block text-xs text-muted-foreground">Up to 500 HTML files per import · 20 MB total</span>
          <input id="blueprint-files" type="file" multiple accept=".html,.htm,.css,.zip" className="sr-only" onChange={(event) => setFiles(Array.from(event.currentTarget.files ?? []))} />
        </label>
        {files.length > 0 && <p className="text-xs text-muted-foreground">{files.map((file) => file.name).join(' · ')}</p>}
        <Button type="submit" pending={busy} disabled={files.length === 0 || !version.trim()}>
          {busy ? 'Importing…' : 'Import source blueprints'}
        </Button>
      </form>

      <section>
        <div className="flex items-baseline justify-between gap-3 border-b border-rule pb-3">
          <div>
            <h2 className="font-heading text-xl font-bold">Registry source catalog</h2>
            <p className="mt-1 text-xs text-muted-foreground">{rows.length} uploaded versions · grouped by section type and layout variant</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => void reload()}>Refresh</Button>
            <Button variant="outline" pending={busy} disabled={!version.trim() || rows.every((row) => row.version !== version || row.status === 'ready')} onClick={() => void enableVersion()}>
              Enable v{version || '…'} for AI
            </Button>
          </div>
        </div>
        <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="max-h-[70vh] space-y-2 overflow-auto">
            {rows.length === 0 ? <Empty>No source blueprints uploaded yet.</Empty> : rows.map((row) => (
              <button key={row.id} type="button" onClick={() => void openPreview(row)} className={`w-full rounded-md border p-4 text-left transition-colors ${selected?.id === row.id ? 'border-brand bg-accent/50' : 'border-rule hover:bg-muted/40'}`}>
                <span className="flex items-center justify-between gap-3">
                  <span className="font-medium">{row.sectionType} · {row.name}</span>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">v{row.version}</span>
                </span>
              <span className="mt-1 block font-mono text-xs text-muted-foreground">{row.blueprintKey} · {row.status === 'ready' ? 'available to AI' : 'source draft'}</span>
              </button>
            ))}
          </div>
          <div className="min-h-[420px] overflow-hidden rounded-md border border-rule bg-white">
            {selected && preview ? <iframe title={`Wireframe ${selected.name}`} sandbox="allow-scripts" srcDoc={preview} className="h-[70vh] min-h-[420px] w-full border-0" /> : <div className="grid h-full min-h-[420px] place-items-center px-6 text-center text-sm text-muted-foreground">Choose a blueprint to preview its wireframe.</div>}
          </div>
        </div>
      </section>
    </div>
  )
}
