/**
 * The values filled into the legal pages' {{placeholders}}.
 *
 * The Markdown beside this file is a copy of the drafts in
 * mainApp/docs/legal/dukafi/, adjusted for publishing (Google sign-in
 * section, no features we don't have yet). Change a value here and rebuild;
 * every page picks it up. A value that is `false` or `''` takes the
 * `{{else}}` branch of an `{{#if name}}` block (or drops the block).
 *
 * The build fails if a page uses a placeholder that isn't listed here, so
 * nothing like `{{name}}` can reach the published site.
 */

const site = 'https://dukafi.app'

export const legalValues = {
  // TODO: replace with the registered legal entity's name (as on the BRS /
  // eCitizen certificate) once Dukafi is registered, and set company_reg_no.
  company_legal_name: 'Dukafi',
  company_reg_no: '',
  registered_address: 'Nairobi, Kenya',
  platform_domain: 'dukafi.app',

  privacy_email: 'privacy@dukafi.app',
  support_email: 'support@dukafi.app',
  security_email: 'support@dukafi.app',
  legal_email: 'support@dukafi.app',
  abuse_email: 'support@dukafi.app',

  effective_date: '29 December 2026',
  policy_version: '1.0',
  terms_version: '1.0',
  dpa_version: '1.0',

  // Not registered with the ODPC yet: '' shows "registration is in progress".
  // No Data Protection Officer named: the privacy email is the contact.
  odpc_registration_no: '',
  dpo_name: '',

  privacy_url: `${site}/privacy`,
  terms_url: `${site}/terms`,
  cookie_policy_url: `${site}/cookies`,
  aup_url: `${site}/acceptable-use`,
  dpa_url: `${site}/dpa`,
  subprocessors_url: `${site}/sub-processors`,
  pricing_url: `${site}/#pricing`,

  // Railway runs in "Asia Southeast" (Singapore); Cloudflare and Vercel serve
  // from their worldwide edge networks; most providers are US companies.
  hosting_countries:
    'our application servers and databases are in Singapore; most of our service providers are United States companies; and our content delivery networks (Cloudflare, Vercel) serve pages from locations worldwide',
  railway_region: 'Singapore (Asia Southeast)',

  notice_days: 30,
  price_notice_days: 30,
  subprocessor_notice_days: 30,
  log_retention_days: 90,
  backup_retention_days: 30,
  export_window_days: 30,
  account_deletion_days: 30,
  deletion_days: 30,
  billing_retention_years: 7,
  ai_usage_retention_months: 24,
  forward_request_days: 5,
  audit_notice_days: 30,
  abuse_response_hours: 48,

  billing_interval_text: 'monthly or yearly',
  trial_text:
    'every new shop gets a 7-day free trial on its Starter plan; there is no free-forever plan, a shop not paid for when its trial ends stops until it is, and every new account gets AI credits to start with',
  // Credits never expire (BillingPlans): the else branch is unused today.
  credits_roll_over: true,
  topup_expiry_text: '12 months after purchase',
  vat_inclusive: false,
  // BillingPlans::GRACE — 3 days after a paid period ends.
  grace_days: 3,
  min_liability_cap: 100,
  mediation: true,

  // Paid AI tiers don't yet force data_collection=deny on every provider.
  ai_no_training: false,
  // No "turn off AI access to customer data" setting exists yet.
  ai_pii_toggle: false,
  // dukafi.app sets no analytics or marketing cookies.
  landing_analytics: false,
  landing_marketing: false,
  analytics_provider: '',
  analytics_rows: '',
  marketing_rows: '',
} satisfies Record<string, string | number | boolean>

export type LegalValues = typeof legalValues
