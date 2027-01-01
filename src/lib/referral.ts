/**
 * Referrals from shops' "dukafi" badges. Every Starter-plan and promoter shop ends its pages with
 * "dukafi, create your online shop →", linking here as
 * `/?ref=<shop slug>&utm_source=storefront&utm_medium=badge&utm_campaign=made_with`.
 * The visitor may look around and come back later, so `ref` and the utm_ tags
 * are kept first-party (localStorage) for 60 days, the latest badge winning,
 * and added to every link that goes to sign up on the dashboard (sign-up and
 * "Use this template"). The dashboard sends `ref` with the new account and
 * Core records the shop when it exists (services/referrals.rb).
 *
 * No imports and no import.meta: `node --test` runs this file's tests as is.
 */
export const REFERRAL_KEY = 'dukafi_ref'
export const REFERRAL_TTL_MS = 60 * 24 * 60 * 60 * 1000
export const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const
/** The dashboard paths that start an account. */
export const SIGN_UP_PATHS = ['/signup', '/start', '/create-shop']

const SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/

export type Referral = { ref: string; utm: Record<string, string>; at: number }
export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** The referral in a page address's query, or null when it names no shop. */
export function referralFrom(search: string, now: number): Referral | null {
  const query = new URLSearchParams(search)
  const ref = (query.get('ref') ?? '').trim().toLowerCase()
  if (!SLUG.test(ref)) return null
  const utm: Record<string, string> = {}
  for (const key of UTM_KEYS) {
    const value = query.get(key)
    if (value) utm[key] = value.slice(0, 100)
  }
  return { ref, utm, at: now }
}

/** Keeps the address's referral, then answers the one in force (or null). */
export function captureReferral(search: string, store: Store | null, now: number): Referral | null {
  const fresh = referralFrom(search, now)
  try {
    if (fresh) {
      store?.setItem(REFERRAL_KEY, JSON.stringify(fresh))
      return fresh
    }
    const raw = store?.getItem(REFERRAL_KEY)
    if (!raw) return null
    const kept = JSON.parse(raw) as Partial<Referral>
    if (typeof kept.at !== 'number' || now - kept.at > REFERRAL_TTL_MS || typeof kept.ref !== 'string' || !SLUG.test(kept.ref)) {
      store?.removeItem(REFERRAL_KEY)
      return null
    }
    return { ref: kept.ref, utm: kept.utm ?? {}, at: kept.at }
  } catch {
    return fresh // storage refused (private mode): this page's links still carry it
  }
}

/**
 * `href` with the referral added, when it is a sign-up link on the dashboard
 * (`dashboard`: its origin) and does not name a referral of its own.
 */
export function withReferral(href: string, referral: Referral | null, dashboard: string): string {
  if (!referral) return href
  let url: URL
  try {
    url = new URL(href, dashboard)
  } catch {
    return href
  }
  if (url.origin !== new URL(dashboard).origin) return href
  if (!SIGN_UP_PATHS.some((path) => url.pathname === path || url.pathname.startsWith(`${path}/`))) return href
  if (url.searchParams.has('ref')) return href
  url.searchParams.set('ref', referral.ref)
  for (const [key, value] of Object.entries(referral.utm)) {
    if (!url.searchParams.has(key)) url.searchParams.set(key, value)
  }
  return url.toString()
}
