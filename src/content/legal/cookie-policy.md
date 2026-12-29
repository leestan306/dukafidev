<!--
DRAFT — must be reviewed by a Kenyan advocate.
Covers dukafi.app (landing), dashboard.dukafi.app, and the plugin registry.
Built from data-inventory.md §2.2–2.3 and the ODPC Guidance Note for Data
Protection Policies (2026) pp.27–28 checklist: what, how stored, purpose,
type, third parties, how to opt out.
Regenerate the tables whenever the inventory changes.
-->

# Cookie Policy

**Effective:** {{effective_date}}

Cookies are small files a website saves in your browser. "Local storage" and
"session storage" are similar browser storage. This policy lists everything
Dukafi stores on your device on **{{platform_domain}}** and
**dashboard.{{platform_domain}}**, why, and how to control it.

**On {{platform_domain}} itself** (this marketing site) we set no cookies and
use no analytics or advertising tags; our fonts are served from our own
site. The plugin developer pages under {{platform_domain}}/account use the
session storage item listed below only while you are signed in. Everything
else below applies once you sign in to the dashboard.

Shops built on Dukafi have their own cookie policies — see the shop's footer.

## Strictly necessary (always on)

These make sign-in, security and the dashboard work. Under Kenyan law we tell
you about them; we don't need to ask.

| Name | Type | Purpose | Lasts |
|---|---|---|---|
| `__Host-dukafi_session` | First-party cookie, encrypted, HttpOnly | Keeps you signed in, remembers the shop you're working on | 5 days after your last visit |
| `dukafi.templateChoice` | Local storage | Remembers the template you picked before signing up | Until you sign up |
| `dukafi:ai-reference-chat:…` | Session storage | Your AI chat for this tab (not stored on our servers) | Until you close the tab |
| `dukafi:styles-draft:…` | Session storage | Unsaved design changes | Until you close the tab |
| `dukafi_registry_session` | Session storage | Plugin developer sign-in (registry pages) | Until you close the tab |

## Preferences (on by default in the dashboard; device-only)

Saved only on your device; never sent to us or anyone else.

| Name | Purpose |
|---|---|
| `dukafi-editor-prefs` | Editor settings |
| `dukafi-editor-layout-v2` | Panel layout |
| `dukafi-admin-nav-mode` | Menu collapsed or open |
| `dukafi.defaultThemeDismissed` | You closed the theme prompt |
| `spotlight:recent-commands` | Recent commands in the command palette |
| `dukafi:ai-console:pages-hidden` | Page list shown or hidden |

## Analytics

{{#if landing_analytics}}
We use {{analytics_provider}} to count visits and see which pages help.
It's off until you agree to it.

| Name | Provider | Purpose | Lasts |
|---|---|---|---|
{{analytics_rows}}
{{else}}
We use **no** analytics cookies today.
{{/if}}

## Marketing

We use **no** advertising or tracking pixels{{#if landing_marketing}}, except
{{marketing_rows}}, which only load after you opt in{{/if}}.

## Third parties

- **Google Fonts** — when you preview fonts in the design editor, your browser
  loads them from Google, which receives your IP address. Published shops use
  self-hosted copies and don't contact Google.
- **Google Sign-In** — if you choose "Continue with Google", Google sets its own
  cookies on its own site.
- **Paystack** — the checkout page for plans is Paystack's and uses its cookies.

## Your choices

- Because we only use strictly necessary storage and device-only preferences,
  there is nothing to opt in to today. If we ever add analytics or marketing
  cookies, we will ask for your consent first and update this policy.
- You can delete cookies and site data in your browser settings at any time.
  If you block strictly necessary cookies you won't be able to sign in.

Questions: {{privacy_email}}.
