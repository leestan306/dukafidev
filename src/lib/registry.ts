/**
 * The registry client.
 *
 * dukafi.dev is a static site; registry.dukafi.dev is the Go service. On the
 * real domain they are same-site, so the HttpOnly cookie rides along. This
 * page is often opened on localhost against the live registry — that is
 * cross-site, SameSite=Lax will not send the cookie, and every later call
 * looks signed-out. Login already returns the session in the body for that
 * case; we keep it in sessionStorage and send it as Bearer as well.
 *
 * The base URL is baked at build time. `PUBLIC_` so Astro exposes it to the
 * browser bundle; point it at localhost:8080 in .env for local work.
 */
const BASE = (
  import.meta.env.PUBLIC_REGISTRY_URL ?? 'https://registry.dukafi.dev'
).replace(/\/$/, '')

const SESSION_KEY = 'dukafi_registry_session'

function readSession(): string | null {
  try {
    return sessionStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

function writeSession(token: string | null): void {
  try {
    if (token) sessionStorage.setItem(SESSION_KEY, token)
    else sessionStorage.removeItem(SESSION_KEY)
  } catch {
    /* private mode / blocked storage */
  }
}

export const CATEGORIES = [
  'payments',
  'shipping',
  'marketing',
  'analytics',
  'content',
  'media',
  'integrations',
  'other',
] as const

export type Category = (typeof CATEGORIES)[number]
export type Status = 'pending' | 'approved' | 'rejected' | 'unlisted'

export interface Account {
  id: string
  email: string
  createdAt: string
  admin: boolean
}

export interface SectionBlueprint {
  id: string
  blueprintKey: string
  version: string
  sectionType: string
  variantKey: string
  name: string
  status: 'source' | 'ready'
  updatedAt: string
  html?: string
  css?: string
}

export interface Plugin {
  id: string
  name: string
  description: string
  version: string
  author: string
  category: Category
  images: string[]
  logo?: string
  homepage?: string
  license?: string
  minDukafiVersion?: string
  licensed: boolean
  pricing: { model: 'free' | 'paid'; price?: string; purchaseUrl?: string }
  distribution: {
    type: 'public' | 'licensed'
    downloadUrl?: string
    sha256?: string
    licenseUrl?: string
    checkUrl?: string
  }
  updatedAt: string

  // Present only on the owner's own view and in the review queue.
  hosted?: boolean
  status?: Status
  manifestUrl?: string
  submittedAt?: string
  approvedAt?: string
  refreshedAt?: string
  rejectReason?: string
  refreshError?: string
  publishedBy?: string
}

/**
 * An error carrying what the API actually said.
 *
 * The registry answers with a code and a human message, and for a bad manifest
 * the FIELD that is wrong. Flattening that into "request failed" would throw
 * away the only thing that tells an author what to fix, which is the single
 * most common thing anyone will hit on this site.
 */
export class RegistryError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly field?: string,
    /** Seconds, from the Retry-After header on a 429. */
    readonly retryAfter?: number,
  ) {
    super(message)
    this.name = 'RegistryError'
  }
}

/** "too many requests" with no timeframe is a dead end for the reader. */
export function describeWait(seconds: number): string {
  if (seconds <= 90) return `${Math.max(1, Math.round(seconds))} seconds`
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} minutes`
  const hours = Math.round(minutes / 60)
  return hours === 1 ? 'an hour' : `${hours} hours`
}

// JSON objects are encoded here; FormData is sent as-is so the browser can
// set the multipart boundary. `body` is Omit-ed and re-declared rather than
// intersected so a plain object still type-checks.
async function request<T>(
  path: string,
  init: Omit<RequestInit, 'body'> & { body?: unknown } = {},
): Promise<T> {
  const { body, ...rest } = init
  const json = body !== undefined && !(body instanceof FormData)
  let response: Response
  try {
    const token = readSession()
    response = await fetch(`${BASE}${path}`, {
      ...rest,
      credentials: 'include',
      headers: {
        ...(json ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...((rest.headers as Record<string, string> | undefined) ?? {}),
      },
      body: json ? JSON.stringify(body) : (body as BodyInit | undefined),
    })
  } catch {
    // fetch only rejects for network-level failures — DNS, TLS, CORS, offline.
    // Saying so beats a bare "Failed to fetch".
    throw new RegistryError(0, 'unreachable', 'Could not reach the registry. Check your connection and try again.')
  }

  if (response.status === 204) return undefined as T

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    const error = (payload as { error?: { code?: string; message?: string; field?: string } } | null)?.error
    const retryAfter = Number(response.headers.get('Retry-After'))
    throw new RegistryError(
      response.status,
      error?.code ?? 'unknown',
      error?.message ?? `Request failed (${response.status})`,
      error?.field,
      Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : undefined,
    )
  }
  return payload as T
}

// ── Auth ─────────────────────────────────────────────────────────────────────

async function startSession(path: string, email: string, password: string): Promise<{ account: Account }> {
  const result = await request<{ account: Account; session?: string }>(path, {
    method: 'POST',
    body: { email, password },
  })
  writeSession(result.session ?? null)
  return result
}

export const auth = {
  signup: (email: string, password: string) => startSession('/v1/auth/signup', email, password),

  login: (email: string, password: string) => startSession('/v1/auth/login', email, password),

  logout: async () => {
    try {
      return await request<{ ok: true }>('/v1/auth/logout', { method: 'POST' })
    } finally {
      writeSession(null)
    }
  },

  /** Resolves to null when signed out, rather than throwing — every page asks. */
  me: async (): Promise<Account | null> => {
    try {
      return (await request<{ account: Account }>('/v1/auth/me')).account
    } catch (error) {
      if (error instanceof RegistryError && error.status === 401) {
        writeSession(null)
        return null
      }
      throw error
    }
  },
}

// ── Publishing ───────────────────────────────────────────────────────────────

export const mine = {
  list: () => request<{ plugins: Plugin[]; total: number }>('/v1/me/plugins'),

  publish: (manifestUrl: string, note?: string) =>
    request<{ plugin: Plugin }>('/v1/me/plugins', { method: 'POST', body: { manifestUrl, note: note ?? '' } }),

  publishUpload: (form: FormData) =>
    request<{ plugin: Plugin }>('/v1/me/plugins', { method: 'POST', body: form }),

  refresh: (id: string) =>
    request<{ plugin: Plugin }>(`/v1/me/plugins/${encodeURIComponent(id)}/refresh`, { method: 'POST' }),

  withdraw: (id: string) =>
    request<{ ok: true }>(`/v1/me/plugins/${encodeURIComponent(id)}`, { method: 'DELETE' }),
}

// ── Browsing ─────────────────────────────────────────────────────────────────

export const catalogue = {
  search: (params: { q?: string; category?: string; licensed?: boolean } = {}) => {
    const query = new URLSearchParams()
    if (params.q) query.set('q', params.q)
    if (params.category) query.set('category', params.category)
    if (params.licensed !== undefined) query.set('licensed', String(params.licensed))
    const suffix = query.toString()
    return request<{ plugins: Plugin[]; total: number }>(`/v1/plugins${suffix ? `?${suffix}` : ''}`)
  },

  categories: () => request<{ categories: { id: Category; count: number }[] }>('/v1/categories'),
}

// ── Review (the admin account only) ──────────────────────────────────────────

export const review = {
  queue: (status?: Status) =>
    request<{ plugins: Plugin[]; total: number }>(`/v1/admin/plugins${status ? `?status=${status}` : ''}`),

  approve: (id: string) =>
    request<Plugin>(`/v1/admin/plugins/${encodeURIComponent(id)}/approve`, { method: 'POST' }),

  reject: (id: string, reason: string) =>
    request<Plugin>(`/v1/admin/plugins/${encodeURIComponent(id)}/reject`, { method: 'POST', body: { reason } }),

  unlist: (id: string, reason: string) =>
    request<Plugin>(`/v1/admin/plugins/${encodeURIComponent(id)}/unlist`, { method: 'POST', body: { reason } }),

  refresh: (id: string) =>
    request<Plugin>(`/v1/admin/plugins/${encodeURIComponent(id)}/refresh`, { method: 'POST' }),
}

// ── Internal section blueprint catalog ──────────────────────────────────────

export const blueprints = {
  list: () => request<{ blueprints: SectionBlueprint[]; total: number }>('/v1/admin/blueprints'),
  get: (id: string) => request<{ blueprint: SectionBlueprint }>(`/v1/admin/blueprints/${encodeURIComponent(id)}`),
  import: (form: FormData) => request<{ imported: number; version: string }>('/v1/admin/blueprints/import', { method: 'POST', body: form }),
  enableVersion: (version: string) => request<{ ok: true; version: string; enabled: number }>(`/v1/admin/blueprints/enable?version=${encodeURIComponent(version)}`, { method: 'POST' }),
}
