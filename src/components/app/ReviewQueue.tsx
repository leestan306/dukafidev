import { useEffect, useState } from 'react'
import { auth, review, type Account, type Plugin, type Status } from '@/lib/registry'
import { Button, Empty, ErrorNote, Spinner, StatusPill, inputClass } from './ui'

const TABS: { id: Status; label: string }[] = [
  { id: 'pending', label: 'Waiting' },
  { id: 'approved', label: 'Listed' },
  { id: 'rejected', label: 'Turned down' },
  { id: 'unlisted', label: 'Unlisted' },
]

/**
 * The review queue — the one screen only the REGISTRY_ADMIN_EMAIL account can
 * use.
 *
 * The client-side check below is a courtesy, not the gate. Every button here
 * calls an endpoint that checks the same thing server-side; hiding the screen
 * only saves an ordinary account from a confusing 403.
 */
export function ReviewQueue() {
  const [account, setAccount] = useState<Account | null>(null)
  const [tab, setTab] = useState<Status>('pending')
  const [plugins, setPlugins] = useState<Plugin[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  // Bumped after an approve/reject/unlist to re-run the queue effect. A
  // counter rather than calling a loader directly, so there is exactly one
  // place that fetches the queue.
  const [reloads, setReloads] = useState(0)

  // Who is asking. Resolved once; the queue effect below waits on it.
  useEffect(() => {
    let live = true
    void (async () => {
      const who = await auth.me()
      if (!live) return
      if (!who) {
        window.location.href = '/account/login'
        return
      }
      setAccount(who)
      // An ordinary account has nothing to load — the queue effect will not
      // run for it, so this is where its spinner has to stop.
      if (!who.admin) setLoading(false)
    })()
    return () => {
      live = false
    }
  }, [])

  // The queue itself, reloaded whenever the tab or the account changes. One
  // effect, not two, so there is no path where both fire for the same state.
  useEffect(() => {
    if (!account?.admin) return
    let live = true
    void (async () => {
      try {
        const queue = await review.queue(tab)
        if (!live) return
        setPlugins(queue.plugins)
        setError(null)
      } catch (caught) {
        if (live) setError(caught)
      } finally {
        if (live) setLoading(false)
      }
    })()
    return () => {
      live = false
    }
  }, [tab, account, reloads])

  if (loading && !account) return <Spinner label="Checking your account…" />

  if (account && !account.admin) {
    return (
      <Empty>
        This account cannot review plugins. Reviewing is limited to the address
        set as <code className="font-mono">REGISTRY_ADMIN_EMAIL</code> on the
        registry.
      </Empty>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2 border-b border-rule pb-4">
        {TABS.map((entry) => (
          <button
            key={entry.id}
            onClick={() => {
              setTab(entry.id)
              setLoading(true)
            }}
            className={`rounded-md px-3.5 py-2 text-sm transition-colors ${
              tab === entry.id
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <ErrorNote error={error} />

      {loading ? (
        <Spinner label="Loading…" />
      ) : plugins.length === 0 ? (
        <Empty>Nothing here.</Empty>
      ) : (
        <div className="space-y-4">
          {plugins.map((plugin) => (
            <ReviewRow
              key={plugin.id}
              plugin={plugin}
              onDone={() => setReloads((count) => count + 1)}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function ReviewRow({ plugin, onDone }: { plugin: Plugin; onDone: () => void }) {
  const [reason, setReason] = useState('')
  const [asking, setAsking] = useState<'reject' | 'unlist' | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)

  async function act(action: 'approve' | 'reject' | 'unlist' | 'refresh') {
    setBusy(true)
    setError(null)
    try {
      if (action === 'approve') await review.approve(plugin.id)
      else if (action === 'refresh') await review.refresh(plugin.id)
      else if (action === 'reject') await review.reject(plugin.id, reason)
      else await review.unlist(plugin.id, reason)
      setAsking(null)
      setReason('')
      onDone()
    } catch (caught) {
      setError(caught)
    } finally {
      setBusy(false)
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
              {plugin.id} · {plugin.version} · {plugin.category}
            </span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{plugin.description}</p>

          <dl className="mt-4 grid gap-x-6 gap-y-1.5 text-xs sm:grid-cols-[130px_1fr]">
            {/* The account that pressed publish, which is not necessarily what
                the manifest claims in its `author` field. */}
            <dt className="font-mono uppercase tracking-[0.12em] text-muted-foreground">
              Published by
            </dt>
            <dd className="font-mono break-all">{plugin.publishedBy ?? '—'}</dd>

            <dt className="font-mono uppercase tracking-[0.12em] text-muted-foreground">
              Source
            </dt>
            <dd className="font-mono break-all">
              {plugin.hosted ? (
                'Hosted on this registry'
              ) : plugin.manifestUrl ? (
                <a href={plugin.manifestUrl} className="underline underline-offset-4" rel="noreferrer nofollow" target="_blank">
                  {plugin.manifestUrl}
                </a>
              ) : (
                '—'
              )}
            </dd>

            <dt className="font-mono uppercase tracking-[0.12em] text-muted-foreground">
              Distribution
            </dt>
            <dd className="font-mono break-all">
              {plugin.distribution.type}
              {plugin.distribution.downloadUrl ? ` · ${plugin.distribution.downloadUrl}` : ''}
              {plugin.distribution.licenseUrl ? ` · ${plugin.distribution.licenseUrl}` : ''}
            </dd>

            {plugin.distribution.sha256 && (
              <>
                <dt className="font-mono uppercase tracking-[0.12em] text-muted-foreground">
                  sha256
                </dt>
                <dd className="font-mono break-all">{plugin.distribution.sha256}</dd>
              </>
            )}

            <dt className="font-mono uppercase tracking-[0.12em] text-muted-foreground">
              Pricing
            </dt>
            <dd className="font-mono">
              {plugin.pricing?.model === 'paid'
                ? `${plugin.pricing.price ?? 'paid'}${plugin.pricing.purchaseUrl ? ` · ${plugin.pricing.purchaseUrl}` : ''}`
                : 'free'}
            </dd>
          </dl>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {!plugin.hosted && (
            <Button variant="outline" pending={busy} onClick={() => void act('refresh')}>
              Re-read
            </Button>
          )}
          {plugin.status !== 'approved' && (
            <Button pending={busy} onClick={() => void act('approve')}>
              Approve
            </Button>
          )}
          {plugin.status === 'approved' ? (
            <Button variant="danger" onClick={() => setAsking('unlist')}>
              Unlist
            </Button>
          ) : (
            plugin.status !== 'rejected' && (
              <Button variant="danger" onClick={() => setAsking('reject')}>
                Turn down
              </Button>
            )
          )}
        </div>
      </div>

      {asking && (
        <div className="mt-5 rounded-md border border-rule bg-muted/40 p-4">
          <label className="block">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
              Reason — the author sees this
            </span>
            <input
              autoFocus
              className={`${inputClass} mt-2`}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={
                asking === 'reject'
                  ? 'e.g. the sha256 does not match the archive'
                  : 'e.g. the download URL has been dead for a week'
              }
            />
          </label>
          <div className="mt-3 flex gap-2">
            <Button
              variant="danger"
              pending={busy}
              // A reason is required, not optional. "Rejected" with no
              // explanation is the thing that makes a registry feel arbitrary,
              // and it is the author's only route to fixing the problem.
              disabled={reason.trim().length < 3}
              onClick={() => void act(asking)}
            >
              {asking === 'reject' ? 'Turn down' : 'Unlist'}
            </Button>
            <Button variant="outline" onClick={() => setAsking(null)}>
              Cancel
            </Button>
          </div>
        </div>
      )}

      {(error || plugin.refreshError) && (
        <div className="mt-5 space-y-3">
          <ErrorNote error={error} />
          {plugin.refreshError && (
            <p className="rounded-md border border-border bg-muted px-4 py-3 text-sm">
              Last read failed: {plugin.refreshError}
            </p>
          )}
        </div>
      )}
    </article>
  )
}
