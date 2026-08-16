import { useCallback, useEffect, useState } from 'react'
import { CATEGORIES, catalogue, type Category, type Plugin } from '@/lib/registry'
import { Empty, ErrorNote, Spinner } from './ui'

/**
 * The public catalogue. Same endpoint a Dukafi store's plugin browser calls,
 * so what is shown here is exactly what a merchant will see in their admin.
 */
export function PluginBrowser() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | ''>('')
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [plugins, setPlugins] = useState<Plugin[]>([])
  const [selected, setSelected] = useState<Plugin | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)

  const search = useCallback(async (q: string, cat: string) => {
    setError(null)
    try {
      setPlugins((await catalogue.search({ q, category: cat || undefined })).plugins)
    } catch (caught) {
      setError(caught)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void catalogue.categories().then((data) => {
      setCounts(Object.fromEntries(data.categories.map((entry) => [entry.id, entry.count])))
    }).catch(() => {})
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => void search(query, category), 250)
    return () => clearTimeout(timer)
  }, [query, category, search])

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search plugins…"
          className="w-full rounded-md border border-input bg-background px-4 py-3 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-brand focus:ring-2 focus:ring-brand/25"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <CategoryChip active={category === ''} onClick={() => setCategory('')}>
          Everything
        </CategoryChip>
        {CATEGORIES.map((entry) => (
          <CategoryChip
            key={entry}
            active={category === entry}
            onClick={() => setCategory(category === entry ? '' : entry)}
          >
            {entry}
            {counts[entry] ? <span className="ml-1.5 opacity-60">{counts[entry]}</span> : null}
          </CategoryChip>
        ))}
      </div>

      <div className="mt-10">
        <ErrorNote error={error} />
        {loading ? (
          <Spinner label="Loading the catalogue…" />
        ) : plugins.length === 0 ? (
          <Empty>
            {query || category
              ? 'Nothing matches that.'
              : 'The catalogue is empty. Be the first — publish a plugin.'}
          </Empty>
        ) : (
          <div className="grid gap-px border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-3">
            {plugins.map((plugin) => (
              <PluginCard key={plugin.id} plugin={plugin} onOpen={() => setSelected(plugin)} />
            ))}
          </div>
        )}
      </div>

      {selected && <PluginDetails plugin={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}

function CategoryChip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
        active
          ? 'border-brand bg-brand text-white'
          : 'border-border text-muted-foreground hover:text-foreground'
      }`}
    >
      {children}
    </button>
  )
}

function PluginLogo({ src, name, size = 'md' }: { src?: string; name: string; size?: 'sm' | 'md' }) {
  const box = size === 'sm' ? 'size-10' : 'size-12'
  if (src) {
    return (
      <img
        src={src}
        alt=""
        className={`${box} shrink-0 rounded-md border border-rule object-cover`}
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      className={`${box} inline-flex shrink-0 items-center justify-center rounded-md border border-rule bg-muted font-heading text-lg font-bold text-muted-foreground`}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  )
}

function PluginCard({ plugin, onOpen }: { plugin: Plugin; onOpen: () => void }) {
  return (
    <article className="flex flex-col bg-background p-6">
      <div className="flex items-start gap-3">
        <PluginLogo src={plugin.logo} name={plugin.name} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-heading text-lg font-bold">{plugin.name}</h3>
            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
              {plugin.version}
            </span>
          </div>
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {plugin.description}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {plugin.category}
        </span>
        {plugin.licensed ? (
          <span className="rounded-full border border-brand/40 bg-accent px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-accent-foreground">
            {plugin.pricing?.price ?? 'licensed'}
          </span>
        ) : (
          <span className="rounded-full border border-border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            free
          </span>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-rule pt-4 text-xs text-muted-foreground">
        <span className="truncate">{plugin.author}</span>
        <button
          type="button"
          onClick={onOpen}
          className="shrink-0 text-brand-ink underline underline-offset-4"
        >
          Details
        </button>
      </div>
    </article>
  )
}

function PluginDetails({ plugin, onClose }: { plugin: Plugin; onClose: () => void }) {
  const shots = plugin.images?.filter(Boolean) ?? []

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      onClick={onClose}
      role="presentation"
    >
      <article
        role="dialog"
        aria-modal="true"
        aria-labelledby="plugin-detail-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg border border-rule bg-background p-6 shadow-xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          <PluginLogo src={plugin.logo} name={plugin.name} />
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand-ink">
              {plugin.category}
              {plugin.licensed ? ' · licensed' : ' · free'}
            </p>
            <h2 id="plugin-detail-title" className="mt-1 font-heading text-2xl font-bold">
              {plugin.name}
            </h2>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              {plugin.id} · {plugin.version}
              {plugin.author ? ` · ${plugin.author}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md border border-border px-3 py-1.5 text-sm"
          >
            Close
          </button>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{plugin.description}</p>

        {shots.length > 0 && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {shots.map((src) => (
              <img
                key={src}
                src={src}
                alt=""
                className="w-full rounded-md border border-rule object-cover"
              />
            ))}
          </div>
        )}

        {plugin.homepage && (
          <p className="mt-6 text-sm">
            <a
              href={plugin.homepage}
              rel="noreferrer nofollow"
              target="_blank"
              className="text-brand-ink underline underline-offset-4"
            >
              Homepage
            </a>
          </p>
        )}
      </article>
    </div>
  )
}
