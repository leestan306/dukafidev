import type { ReactNode } from 'react'
import { describeWait, RegistryError } from '@/lib/registry'

/**
 * The handful of pieces every app island needs, in the landing page's own
 * language — hairline borders, mono labels, terracotta as the single accent.
 * Deliberately not more shadcn components: these screens are four forms and
 * two tables, and matching the page they sit in matters more than inheriting
 * a component library.
 */

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: ReactNode
  children: ReactNode
}) {
  return (
    <label className="block">
      <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </span>
      <div className="mt-2">{children}</div>
      {hint && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{hint}</p>}
    </label>
  )
}

export const inputClass =
  'w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm ' +
  'outline-none transition-colors placeholder:text-muted-foreground/70 ' +
  'focus:border-brand focus:ring-2 focus:ring-brand/25 disabled:opacity-50'

export function Button({
  children,
  variant = 'primary',
  pending = false,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'outline' | 'danger'
  pending?: boolean
}) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium ' +
    'transition-opacity disabled:cursor-not-allowed disabled:opacity-50'
  const variants = {
    primary: 'bg-primary text-primary-foreground hover:opacity-90',
    outline: 'border border-border hover:bg-muted',
    danger: 'border border-destructive/40 text-destructive hover:bg-destructive/10',
  }
  return (
    <button className={`${base} ${variants[variant]}`} disabled={pending || props.disabled} {...props}>
      {pending && (
        <DukafiSpinner className="size-4" />
      )}
      {children}
    </button>
  )
}

/**
 * Renders whatever the API said, including the field name when it named one.
 *
 * A registry rejects manifests for specific, fixable reasons — a missing
 * sha256, a category that is not on the list — and showing "something went
 * wrong" instead of that reason is the difference between an author fixing it
 * in a minute and giving up.
 */
export function ErrorNote({ error }: { error: unknown }) {
  if (!error) return null
  const isRegistry = error instanceof RegistryError
  const message = error instanceof Error ? error.message : String(error)
  return (
    <div
      role="alert"
      className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm"
    >
      <p className="text-destructive">{message}</p>
      {isRegistry && error.field && (
        <p className="mt-1 font-mono text-xs text-muted-foreground">field: {error.field}</p>
      )}
      {/* A rate limit the reader cannot wait out is just a wall. The server
          already computed the answer and put it in Retry-After. */}
      {isRegistry && error.retryAfter !== undefined && (
        <p className="mt-1 text-xs text-muted-foreground">
          Try again in about {describeWait(error.retryAfter)}.
        </p>
      )}
    </div>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-md border border-brand/30 bg-accent px-4 py-3 text-sm text-accent-foreground">
      {children}
    </div>
  )
}

const STATUS_STYLES: Record<string, string> = {
  approved: 'border-brand/40 bg-accent text-accent-foreground',
  pending: 'border-border bg-muted text-muted-foreground',
  rejected: 'border-destructive/40 bg-destructive/5 text-destructive',
  unlisted: 'border-border bg-muted text-muted-foreground',
}

export function StatusPill({ status }: { status?: string }) {
  if (!status) return null
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${
        STATUS_STYLES[status] ?? STATUS_STYLES.pending
      }`}
    >
      {status}
    </span>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-border px-6 py-14 text-center text-sm text-muted-foreground">
      {children}
    </div>
  )
}

export function DukafiSpinner({ className = 'size-4' }: { className?: string }) {
  // The Dukafi hub: a ring with three service dots turning round it.
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 text-current ${className}`}>
      <circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <g
        className="animate-spin motion-reduce:animate-none"
        style={{ transformBox: 'view-box', transformOrigin: '12px 12px', animationDuration: '1s', fill: 'var(--brand-ink, currentColor)' }}
      >
        <circle cx="15.2" cy="3.3" r="2.1" />
        <circle cx="21.3" cy="12" r="2.1" />
        <circle cx="15.2" cy="20.7" r="2.1" />
      </g>
    </svg>
  )
}

export function Spinner({ label }: { label: string }) {
  return (
    <p role="status" className="flex items-center gap-3 py-10 text-sm text-muted-foreground">
      <DukafiSpinner className="size-5" />
      {label}
    </p>
  )
}
