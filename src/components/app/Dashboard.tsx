import { useEffect, useState } from 'react'
import { auth, mine, type Account, type Plugin } from '@/lib/registry'
import { Button, Empty, ErrorNote, Field, Note, Spinner, StatusPill, inputClass } from './ui'

/**
 * The author's dashboard: publish a manifest URL, then watch what happened to
 * it.
 *
 * Everything on this screen is the answer to one question — "is my plugin
 * listed yet, and if not, why not" — so the reject reason and the refresh
 * error are given as much room as the plugin itself.
 */
export function Dashboard() {
  const [account, setAccount] = useState<Account | null>(null)
  const [plugins, setPlugins] = useState<Plugin[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    // The async body lives inside the effect rather than in a useCallback the
    // effect calls: it makes the ordering obvious to a reader and to the
    // lint rule that every setState below happens after an await, never on
    // the synchronous path that would trigger a cascading render.
    let live = true
    void (async () => {
      try {
        const who = await auth.me()
        if (!live) return
        if (!who) {
          // Not an error state. Signed out is the normal condition for
          // anyone arriving here with an expired session.
          window.location.href = '/account/login'
          return
        }
        const owned = await mine.list()
        if (!live) return
        setAccount(who)
        setPlugins(owned.plugins)
      } catch (caught) {
        if (live) setError(caught)
      } finally {
        if (live) setLoading(false)
      }
    })()
    return () => {
      live = false
    }
  }, [])

  if (loading) return <Spinner label="Loading your plugins…" />
  if (!account) return <ErrorNote error={error} />

  return (
    <div className="space-y-12">
      <header className="flex flex-wrap items-baseline justify-between gap-4 border-b border-rule pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-brand-ink">
            Signed in
          </p>
          <p className="mt-2 text-lg font-medium">{account.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {account.admin && (
            <a
              href="/account/review"
              className="rounded-md border border-brand/40 bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
            >
              Review queue
            </a>
          )}
          <Button
            variant="outline"
            onClick={async () => {
              await auth.logout().catch(() => {})
              window.location.href = '/'
            }}
          >
            Sign out
          </Button>
        </div>
      </header>

      <PublishForm onPublished={(plugin) => setPlugins((current) => merge(current, plugin))} />

      <section>
        <h2 className="font-heading text-2xl font-bold">Your plugins</h2>
        <div className="mt-6 space-y-4">
          {plugins.length === 0 ? (
            <Empty>Nothing published yet. Submit a manifest URL above.</Empty>
          ) : (
            plugins.map((plugin) => (
              <PluginRow
                key={plugin.id}
                plugin={plugin}
                onChange={(updated) => setPlugins((current) => merge(current, updated))}
                onRemoved={(id) => setPlugins((current) => current.filter((item) => item.id !== id))}
              />
            ))
          )}
        </div>
      </section>
    </div>
  )
}

/** Replace in place if present, otherwise prepend — a republish is an update. */
function merge(plugins: Plugin[], updated: Plugin): Plugin[] {
  const index = plugins.findIndex((plugin) => plugin.id === updated.id)
  if (index === -1) return [updated, ...plugins]
  const next = [...plugins]
  next[index] = updated
  return next
}

function PublishForm({ onPublished }: { onPublished: (plugin: Plugin) => void }) {
  const [manifestUrl, setManifestUrl] = useState('')
  const [note, setNote] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [done, setDone] = useState<string | null>(null)

  async function onSubmit(event: { preventDefault: () => void }) {
    event.preventDefault()
    setPending(true)
    setError(null)
    setDone(null)
    try {
      const { plugin } = await mine.publish(manifestUrl.trim(), note.trim())
      onPublished(plugin)
      setDone(plugin.name)
      setManifestUrl('')
      setNote('')
    } catch (caught) {
      setError(caught)
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="rounded-lg border border-rule p-8">
      <h2 className="font-heading text-2xl font-bold">Publish a plugin</h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Host the files yourself and give us the URL of a manifest describing
        them. We read it, check it, and list it once it has been reviewed. Ship a
        new version to your own server afterwards and the listing follows on its
        own — no resubmission.
      </p>

      <form onSubmit={onSubmit} className="mt-7 space-y-5">
        <ErrorNote error={error} />
        {done && (
          <Note>
            <strong>{done}</strong> was received and is waiting for review. You
            will see it below.
          </Note>
        )}

        <Field
          label="Manifest URL"
          hint={
            <>
              Must be https and publicly readable. See the{' '}
              <a href="/plugins/publishing" className="text-brand-ink underline underline-offset-4">
                manifest format
              </a>
              .
            </>
          }
        >
          <input
            type="url"
            required
            className={inputClass}
            value={manifestUrl}
            onChange={(event) => setManifestUrl(event.target.value)}
            placeholder="https://hampay.example/dukafi/plugin.json"
          />
        </Field>

        <Field label="Note for the reviewer" hint="Optional. Anything we should know.">
          <textarea
            rows={3}
            maxLength={1000}
            className={inputClass}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </Field>

        <Button type="submit" pending={pending}>
          Submit for review
        </Button>
      </form>
    </section>
  )
}

function PluginRow({
  plugin,
  onChange,
  onRemoved,
}: {
  plugin: Plugin
  onChange: (plugin: Plugin) => void
  onRemoved: (id: string) => void
}) {
  const [busy, setBusy] = useState<'refresh' | 'withdraw' | null>(null)
  const [error, setError] = useState<unknown>(null)

  async function run(action: 'refresh' | 'withdraw') {
    setBusy(action)
    setError(null)
    try {
      if (action === 'refresh') {
        onChange((await mine.refresh(plugin.id)).plugin)
      } else {
        await mine.withdraw(plugin.id)
        onRemoved(plugin.id)
      }
    } catch (caught) {
      setError(caught)
    } finally {
      setBusy(null)
    }
  }

  return (
    <article className="rounded-lg border border-rule p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-heading text-lg font-bold">{plugin.name}</h3>
            <StatusPill status={plugin.status} />
            <span className="font-mono text-xs text-muted-foreground">
              {plugin.id} · {plugin.version}
            </span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{plugin.description}</p>
          <p className="mt-3 truncate font-mono text-xs text-muted-foreground">
            {plugin.manifestUrl}
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          <Button variant="outline" pending={busy === 'refresh'} onClick={() => void run('refresh')}>
            Re-read
          </Button>
          {/* Only while it has never been approved. An approved plugin that
              vanishes breaks every store that installed it, so the server
              refuses — hiding the button keeps that from reading as a bug. */}
          {!plugin.approvedAt && (
            <Button variant="danger" pending={busy === 'withdraw'} onClick={() => void run('withdraw')}>
              Withdraw
            </Button>
          )}
        </div>
      </div>

      {(plugin.rejectReason || plugin.refreshError || Boolean(error)) && (
        <div className="mt-5 space-y-3">
          <ErrorNote error={error} />
          {plugin.rejectReason && (
            <div className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-destructive">
                Not listed
              </p>
              <p className="mt-1 text-destructive">{plugin.rejectReason}</p>
            </div>
          )}
          {plugin.refreshError && (
            <div className="rounded-md border border-border bg-muted px-4 py-3 text-sm">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                Last read failed
              </p>
              <p className="mt-1">{plugin.refreshError}</p>
              <p className="mt-1 text-muted-foreground">
                The listing is unaffected — we keep serving the copy we already have.
              </p>
            </div>
          )}
        </div>
      )}
    </article>
  )
}
