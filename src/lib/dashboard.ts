/**
 * Where the Dukafi app lives. Every "Start 7-day free trial", "Sign in" and "Use this
 * template" goes there. Baked in at build time (PUBLIC_DASHBOARD_URL); the
 * templates and prices themselves are read from it live, so a new template
 * or a price change needs no rebuild of this site.
 */
export const DASHBOARD = (import.meta.env.PUBLIC_DASHBOARD_URL ?? 'https://dashboard.dukafi.app').replace(/\/+$/, '')

export const SIGN_UP = `${DASHBOARD}/signup`
export const SIGN_IN = `${DASHBOARD}/login`
export const TEMPLATES_API = `${DASHBOARD}/api/public/templates`
export const PLANS_API = `${DASHBOARD}/api/public/plans`
