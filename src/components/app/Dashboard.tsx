import { useEffect, useRef, useState } from 'react'
import { auth, mine, CATEGORIES, type Account, type Category, type Plugin } from '@/lib/registry'
import { Button, Empty, ErrorNote, Field, Note, Spinner, StatusPill, inputClass } from './ui'

/**
 * The author's dashboard: describe the plugin, attach the archive, then watch
 * what happened to it.
 *
 * Everything on this screen is the answer to one question — "is my plugin
 * listed yet, and if not, why not" — so the reject reason and the refresh
 * error are given as much room as the plugin itself.
 */
export function Dashboard() {
  const [account, setAccount] = useState<Account | null>(null)
  const [plugins, setPlugins] = useState<Plugin[]>([])
  const [editing, setEditing] = useState<Plugin | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)

  useEffect(() => {
    let live = true
    void (async () => {
      try {
        const who = await auth.me()
        if (!live) return
        if (!who) {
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
            <>
              <a
                href="/account/blueprints"
                className="rounded-md border border-brand/40 bg-accent px-4 py-2 text-sm font-medium text-accent-foreground"
              >
                Section blueprints
              </a>
              <a
                href="/account/review"
                className="rounded-md border border-brand/40 px-4 py-2 text-sm font-medium"
              >
                Review queue
              </a>
            </>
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

      <PublishForm
        editing={editing}
        onCancelEdit={() => setEditing(null)}
        onPublished={(plugin) => {
          setPlugins((current) => merge(current, plugin))
          setEditing(null)
        }}
      />

      <section>
        <h2 className="font-heading text-2xl font-bold">Your plugins</h2>
        <div className="mt-6 space-y-4">
          {plugins.length === 0 ? (
            <Empty>Nothing published yet. Describe the plugin above and attach the archive.</Empty>
          ) : (
            plugins.map((plugin) => (
              <PluginRow
                key={plugin.id}
                plugin={plugin}
                editing={editing?.id === plugin.id}
                onEdit={() => setEditing(plugin)}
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

function merge(plugins: Plugin[], updated: Plugin): Plugin[] {
  const index = plugins.findIndex((plugin) => plugin.id === updated.id)
  if (index === -1) return [updated, ...plugins]
  const next = [...plugins]
  next[index] = updated
  return next
}

function PublishForm({
  onPublished,
  editing,
  onCancelEdit,
}: {
  onPublished: (plugin: Plugin) => void
  editing: Plugin | null
  onCancelEdit: () => void
}) {
  const [id, setId] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [version, setVersion] = useState('1.0.0')
  const [author, setAuthor] = useState('')
  const [category, setCategory] = useState<Category>('other')
  const [licensed, setLicensed] = useState(false)
  const [archive, setArchive] = useState<File | null>(null)
  const [licenseUrl, setLicenseUrl] = useState('')
  const [checkUrl, setCheckUrl] = useState('')
  const [paid, setPaid] = useState(false)
  const [price, setPrice] = useState('')
  const [purchaseUrl, setPurchaseUrl] = useState('')
  const [homepage, setHomepage] = useState('')
  const [license, setLicense] = useState('')
  const [logo, setLogo] = useState<File | null>(null)
  const [screenshots, setScreenshots] = useState<File[]>([])
  const [note, setNote] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<unknown>(null)
  const [done, setDone] = useState<string | null>(null)
  const [fileTick, setFileTick] = useState(0)
  const formRef = useRef<HTMLElement>(null)

  useEffect(() => {
    setError(null)
    setArchive(null)
    setLogo(null)
    setScreenshots([])
    setFileTick((tick) => tick + 1)
    if (!editing) {
      setId('')
      setName('')
      setDescription('')
      setVersion('1.0.0')
      setAuthor('')
      setCategory('other')
      setLicensed(false)
      setLicenseUrl('')
      setCheckUrl('')
      setPaid(false)
      setPrice('')
      setPurchaseUrl('')
      setHomepage('')
      setLicense('')
      setNote('')
      return
    }
    setDone(null)
    setId(editing.id)
    setName(editing.name)
    setDescription(editing.description)
    setVersion(editing.version)
    setAuthor(editing.author)
    setCategory(editing.category)
    setLicensed(Boolean(editing.licensed || editing.distribution?.type === 'licensed'))
    setLicenseUrl(editing.distribution?.licenseUrl ?? '')
    setCheckUrl(editing.distribution?.checkUrl ?? '')
    setPaid(editing.pricing?.model === 'paid')
    setPrice(editing.pricing?.price ?? '')
    setPurchaseUrl(editing.pricing?.purchaseUrl ?? '')
    setHomepage(editing.homepage ?? '')
    setLicense(editing.license ?? '')
    setNote('')
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [editing])

  async function onSubmit(event: { preventDefault: () => void }) {
    event.preventDefault()
    setPending(true)
    setError(null)
    setDone(null)
    try {
      const form = new FormData()
      form.set('id', id.trim())
      form.set('name', name.trim())
      form.set('description', description.trim())
      form.set('version', version.trim())
      form.set('author', author.trim())
      form.set('category', category)
      form.set('homepage', homepage.trim())
      form.set('license', license.trim())
      form.set('note', note.trim())
      form.set('distributionType', licensed ? 'licensed' : 'public')
      if (logo) form.set('logo', logo)
      for (const shot of screenshots) form.append('screenshots', shot)
      if (licensed) {
        form.set('licenseUrl', licenseUrl.trim())
        form.set('checkUrl', checkUrl.trim())
        form.set('pricingModel', paid ? 'paid' : 'free')
        if (paid) {
          form.set('price', price.trim())
          form.set('purchaseUrl', purchaseUrl.trim())
        }
      } else if (archive) {
        form.set('archive', archive)
      }
      const { plugin } = await mine.publishUpload(form)
      onPublished(plugin)
      setDone(savedNotice(plugin))
      setArchive(null)
      setLogo(null)
      setScreenshots([])
      setFileTick((tick) => tick + 1)
    } catch (caught) {
      setError(caught)
    } finally {
      setPending(false)
    }
  }

  return (
    <section ref={formRef} id="publish-plugin" className="rounded-lg border border-rule p-8">
      <h2 className="font-heading text-2xl font-bold">
        {editing ? `Update ${editing.name}` : 'Publish a plugin'}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {editing ? (
          <>
            Change the listing, or attach a new <code className="font-mono text-xs">.tar.gz</code> to
            replace the archive. The id stays the same — that is what stores install by.
            {editing.status === 'rejected'
              ? ' Saving sends this back to the review queue.'
              : editing.status === 'approved'
                ? ' An approved plugin stays listed; we do not re-review every edit.'
                : ''}
          </>
        ) : (
          <>
            Fill this in and attach the <code className="font-mono text-xs">.tar.gz</code>. We store
            the archive, check it, and list it once it has been reviewed. To change a listing later,
            use Update on the row below. See the{' '}
            <a href="/plugins/publishing" className="text-brand-ink underline underline-offset-4">
              publishing notes
            </a>
            .
          </>
        )}
      </p>

      <form onSubmit={onSubmit} className="mt-7 space-y-5">
        <ErrorNote error={error} />
        {done && <Note>{done}</Note>}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Plugin id"
            hint={
              editing
                ? 'Permanent. Stores install by this id, so it cannot change.'
                : 'Permanent. Lowercase letters, numbers, hyphen or underscore.'
            }
          >
            <input
              required
              readOnly={Boolean(editing)}
              className={inputClass}
              value={id}
              onChange={(event) => setId(event.target.value)}
              placeholder="hampay"
              pattern="[a-z0-9][a-z0-9_-]{1,63}"
            />
          </Field>
          <Field
            label="Version"
            hint={
              editing
                ? `Listed as ${editing.version}. Bump this if you attach a new archive.`
                : undefined
            }
          >
            <input
              required
              className={inputClass}
              value={version}
              onChange={(event) => setVersion(event.target.value)}
              placeholder="1.0.0"
            />
          </Field>
        </div>

        <Field label="Name">
          <input
            required
            maxLength={120}
            className={inputClass}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="HamPay"
          />
        </Field>

        <Field label="Description">
          <textarea
            required
            rows={3}
            maxLength={4000}
            className={inputClass}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Author" hint="Optional. Shown on the listing.">
            <input
              maxLength={120}
              className={inputClass}
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
            />
          </Field>
          <Field label="Category">
            <select
              className={inputClass}
              value={category}
              onChange={(event) => setCategory(event.target.value as Category)}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={licensed}
            onChange={(event) => setLicensed(event.target.checked)}
          />
          <span>
            Licensed — merchants redeem a key from you. We never host or proxy that archive.
          </span>
        </label>

        {licensed ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="License URL" hint="Where a store posts a key to get a download.">
              <input
                type="url"
                required
                className={inputClass}
                value={licenseUrl}
                onChange={(event) => setLicenseUrl(event.target.value)}
                placeholder="https://hampay.example/api/download"
              />
            </Field>
            <Field label="Check URL" hint="Optional. Where a store asks if a key is still valid.">
              <input
                type="url"
                className={inputClass}
                value={checkUrl}
                onChange={(event) => setCheckUrl(event.target.value)}
              />
            </Field>
            <label className="flex items-start gap-3 text-sm sm:col-span-2">
              <input
                type="checkbox"
                className="mt-1"
                checked={paid}
                onChange={(event) => setPaid(event.target.checked)}
              />
              <span>Paid — merchants buy the key from you first.</span>
            </label>
            {paid && (
              <>
                <Field label="Price" hint="Free text. e.g. $49/year.">
                  <input
                    className={inputClass}
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    placeholder="$49/year"
                  />
                </Field>
                <Field label="Purchase URL">
                  <input
                    type="url"
                    required
                    className={inputClass}
                    value={purchaseUrl}
                    onChange={(event) => setPurchaseUrl(event.target.value)}
                    placeholder="https://hampay.example/buy"
                  />
                </Field>
              </>
            )}
          </div>
        ) : (
          <Field
            label="Plugin archive"
            hint={
              editing
                ? 'Optional. Leave empty to keep the archive we already have. Attach a new .tar.gz to replace it (at most 5 MB).'
                : 'A gzipped tarball, at most 5 MB. We compute the sha256; you do not paste it.'
            }
          >
            <input
              key={`archive-${fileTick}`}
              type="file"
              required={!editing}
              accept=".tar.gz,application/gzip,application/x-gzip"
              className={inputClass}
              onChange={(event) => setArchive(event.target.files?.[0] ?? null)}
            />
          </Field>
        )}

        <Field
          label="Logo"
          hint={
            editing
              ? 'Optional. Leave empty to keep the current logo. JPEG, PNG, WebP or GIF, at most 1 MB.'
              : 'Optional. JPEG, PNG, WebP or GIF, at most 1 MB. Shown on the catalogue.'
          }
        >
          <input
            key={`logo-${fileTick}`}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp,.gif"
            className={inputClass}
            onChange={(event) => setLogo(event.target.files?.[0] ?? null)}
          />
        </Field>
        <Field
          label="Screenshots"
          hint={
            editing
              ? 'Optional. Leave empty to keep the current shots. New files replace all of them (up to 8, 1 MB each).'
              : 'Optional. Up to 8 pictures of the plugin in use, 1 MB each.'
          }
        >
          <input
            key={`shots-${fileTick}`}
            type="file"
            multiple
            accept="image/png,image/jpeg,image/webp,image/gif,.png,.jpg,.jpeg,.webp,.gif"
            className={inputClass}
            onChange={(event) => setScreenshots(Array.from(event.target.files ?? []))}
          />
        </Field>

        <details className="rounded-md border border-rule px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium">Optional listing details</summary>
          <div className="mt-4 space-y-5">
            <Field label="Homepage">
              <input
                type="url"
                className={inputClass}
                value={homepage}
                onChange={(event) => setHomepage(event.target.value)}
              />
            </Field>
            <Field label="License" hint="SPDX id or a short name, e.g. MIT.">
              <input
                className={inputClass}
                value={license}
                onChange={(event) => setLicense(event.target.value)}
              />
            </Field>
          </div>
        </details>

        <Field label="Note for the reviewer" hint="Optional. Anything we should know.">
          <textarea
            rows={3}
            maxLength={1000}
            className={inputClass}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </Field>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" pending={pending}>
            {editing ? 'Save changes' : 'Submit for review'}
          </Button>
          {editing && (
            <Button type="button" variant="outline" onClick={onCancelEdit}>
              Cancel
            </Button>
          )}
        </div>
      </form>
    </section>
  )
}

function savedNotice(plugin: Plugin): string {
  if (plugin.status === 'pending') {
    return `${plugin.name} was received and is waiting for review. You will see it below.`
  }
  if (plugin.status === 'approved') {
    return `${plugin.name} was updated. Stores will see these changes on the listing.`
  }
  return `${plugin.name} was saved.`
}

function PluginRow({
  plugin,
  editing,
  onEdit,
  onChange,
  onRemoved,
}: {
  plugin: Plugin
  editing: boolean
  onEdit: () => void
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
    <article className={`rounded-lg border p-6 ${editing ? 'border-brand' : 'border-rule'}`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            {plugin.logo && (
              <img
                src={plugin.logo}
                alt=""
                className="size-10 rounded-md border border-rule object-cover"
              />
            )}
            <h3 className="font-heading text-lg font-bold">{plugin.name}</h3>
            <StatusPill status={plugin.status} />
            <span className="font-mono text-xs text-muted-foreground">
              {plugin.id} · {plugin.version}
            </span>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{plugin.description}</p>
          <p className="mt-3 font-mono text-xs text-muted-foreground">
            {plugin.hosted
              ? 'Hosted on this registry'
              : plugin.manifestUrl}
          </p>
        </div>

        <div className="flex shrink-0 gap-2">
          {plugin.hosted && (
            <Button variant="outline" type="button" onClick={onEdit} disabled={editing}>
              {editing ? 'Editing' : 'Update'}
            </Button>
          )}
          {!plugin.hosted && (
            <Button variant="outline" pending={busy === 'refresh'} onClick={() => void run('refresh')}>
              Re-read
            </Button>
          )}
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
