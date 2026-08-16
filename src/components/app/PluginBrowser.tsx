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
    // Debounced, because this fires on every keystroke and each one is a
    // database query on someone else's server.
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
              <PluginCard key={plugin.id} plugin={plugin} />
            ))}
          </div>
        )}
      </div>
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

function PluginCard({ plugin }: { plugin: Plugin }) {
  return (
    <article className="flex flex-col bg-background p-6">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-heading text-lg font-bold">{plugin.name}</h3>
        <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
          {plugin.version}
        </span>
      </div>

      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
        {plugin.description}
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {plugin.category}
        </span>
        {/* What a merchant needs to know before pressing install: a licensed
            plugin needs a key from the vendor, a free one does not. */}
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
        {plugin.homepage && (
          <a
            href={plugin.homepage}
            rel="noreferrer nofollow"
            target="_blank"
            className="shrink-0 text-brand-ink underline underline-offset-4"
          >
            Details
          </a>
        )}
      </div>
    </article>
  )
}
