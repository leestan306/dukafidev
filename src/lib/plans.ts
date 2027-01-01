/**
 * The plans as the pricing cards show them. Core's plan catalogue
 * (GET /admin/api/cms/public/plans) is the source; FALLBACK is what the page
 * is written with, so it reads right with no script or when the app can't be
 * reached. The card text comes from planFeatures() both when the page is
 * built and when the script repaints it from the API, so it is written once.
 *
 * No imports and no import.meta: `node --test` runs this file's tests as is.
 */
export type ShopKind = 'agency' | 'store'

export type Plan = {
  id: string
  kind: ShopKind
  level: 'starter' | 'growth'
  name: string
  priceCents: number
  /** A year paid at once, set per plan (not a discount off the monthly price). */
  yearlyPriceCents: number
  storageBytes: number
  maxItems: number
  maxMembers: number
  maxTables: number
  maxForms: number
  maxPages: number
  customDomains: boolean
  badge: boolean
  emailsPerMonth: number
  bandwidthGb: number
  integrations: boolean
  bestFor: string[]
}

export type Kind = { id: ShopKind; label: string; itemLabel: string; summary: string }

export type Catalogue = { plans: Plan[]; kinds: Kind[]; trialDays: number; yearlyDiscountPercent: number }

/** One line of a card's feature list: `strong` in bold, then `text`. */
export type Feature = { strong?: string; text: string }

const AGENCY_BEST_FOR = ['Events', 'Photography & Videography', 'Travel Agencies', 'General agencies']
const STORE_BEST_FOR = ['Fashion', 'Home and living', 'Electronics', 'Food and groceries', 'Beauty']

const starter = { priceCents: 399, yearlyPriceCents: 3588, storageBytes: 5e9, maxItems: 100, maxMembers: 2, maxTables: 3, maxForms: 3, maxPages: 15, customDomains: true, badge: true, bandwidthGb: 50 }
const growth = { priceCents: 1299, yearlyPriceCents: 11988, storageBytes: 20e9, maxItems: 500, maxMembers: 5, maxTables: 10, maxForms: 10, maxPages: 50, customDomains: true, badge: false, bandwidthGb: 250 }

export const FALLBACK: Catalogue = {
  plans: [
    { id: 'agency_starter', kind: 'agency', level: 'starter', name: 'Agency Starter', ...starter, emailsPerMonth: 0, integrations: false, bestFor: AGENCY_BEST_FOR },
    { id: 'agency_growth', kind: 'agency', level: 'growth', name: 'Agency Growth', ...growth, emailsPerMonth: 0, integrations: true, bestFor: AGENCY_BEST_FOR },
    { id: 'store_starter', kind: 'store', level: 'starter', name: 'Store Starter', ...starter, emailsPerMonth: 300, integrations: true, bestFor: STORE_BEST_FOR },
    { id: 'store_growth', kind: 'store', level: 'growth', name: 'Store Growth', ...growth, emailsPerMonth: 2000, integrations: true, bestFor: STORE_BEST_FOR },
  ],
  kinds: [
    { id: 'agency', label: 'Service agency', itemLabel: 'services', summary: 'You sell services. Customers reach you by WhatsApp, quote requests and enquiry forms: no cart, stock or delivery.' },
    { id: 'store', label: 'Physical products store', itemLabel: 'products', summary: 'You sell physical products with cart, checkout, M-Pesa and cards, stock and delivery.' },
  ],
  trialDays: 7,
  yearlyDiscountPercent: 25,
}

export const BLURBS: Record<Plan['level'], string> = {
  starter: 'Everything to open and start taking enquiries and orders.',
  growth: 'A bigger range, a bigger team and no Dukafi badge.',
}

/** $2.99, $9, $35.88. */
export const money = (cents: number) => `$${(cents / 100).toFixed(cents % 100 === 0 ? 0 : 2)}`
/** What a year paid at once comes to a month: "$2.99/mo billed yearly ($35.88)". */
export const yearlyLine = (plan: Pick<Plan, 'yearlyPriceCents'>) => `${money(Math.round(plan.yearlyPriceCents / 12))}/mo billed yearly (${money(plan.yearlyPriceCents)})`
/** What paying yearly saves against twelve monthly payments, in whole percent. */
export const yearlySaving = (plan: Pick<Plan, 'priceCents' | 'yearlyPriceCents'>) =>
  plan.priceCents > 0 ? Math.round((1 - plan.yearlyPriceCents / (plan.priceCents * 12)) * 100) : 0
const count = (value: number) => value.toLocaleString('en-US')
const gigabytes = (bytes: number) => `${Math.round(bytes / 1e9)} GB`

/** The card's feature list, "Best for" first. `itemLabel` is the kind's word for its items. */
export function planFeatures(plan: Plan, itemLabel?: string): Feature[] {
  const items = itemLabel || (plan.kind === 'agency' ? 'services' : 'products')
  const features: Feature[] = []
  if (plan.bestFor?.length) features.push({ strong: 'Best for:', text: plan.bestFor.join(', ') })
  features.push(
    { strong: count(plan.maxItems), text: items },
    { strong: gigabytes(plan.storageBytes), text: 'storage' },
    { strong: count(plan.maxPages), text: 'pages' },
    { strong: count(plan.maxMembers), text: plan.maxMembers === 1 ? 'team member' : 'team members' },
    { strong: count(plan.maxForms), text: 'forms' },
    { strong: count(plan.maxTables), text: 'data tables' },
  )
  if (plan.customDomains) features.push({ strong: 'Your own domain', text: 'e.g. yourshop.co.ke' })
  features.push(plan.badge ? { text: 'Small "dukafi" badge on your site' } : { strong: 'No "dukafi" badge', text: 'on your site' })
  if (plan.kind === 'store' && plan.emailsPerMonth > 0) features.push({ strong: count(plan.emailsPerMonth), text: 'order emails a month' })
  features.push({ strong: `${count(plan.bandwidthGb)} GB`, text: 'bandwidth a month (fair use)' })
  if (plan.kind === 'agency') {
    features.push(plan.integrations
      ? { strong: 'Connect your own', text: 'email and SMS provider' }
      : { text: 'WhatsApp, quotes and enquiry forms (no email or SMS integrations)' })
  }
  return features
}
