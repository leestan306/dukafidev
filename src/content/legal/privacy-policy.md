<!--
DRAFT — must be reviewed by a Kenyan advocate before publishing.
Audience: merchants, people who sign up, visitors to dukafi.app and dashboard.dukafi.app.
Covers data Dukafi controls. Shop customers' data is covered by each shop's own
policy and by our Data Processing Agreement (Dukafi as processor).
Placeholders: see bottom of file. Built against DPA 2019 s29 and General Regs reg 23.
-->

# Privacy Policy

**Effective:** {{effective_date}} · **Version:** {{policy_version}}

This policy explains how **{{company_legal_name}}** ("Dukafi", "we") collects
and uses personal data when you visit {{platform_domain}}, create an account,
build a shop, or use our AI assistant.
{{#if odpc_registration_no}}We are registered with the Office of the Data
Protection Commissioner (ODPC) as a data controller and data processor,
registration no. **{{odpc_registration_no}}**.{{else}}Our registration with the
Office of the Data Protection Commissioner (ODPC) as a data controller and data
processor is in progress.{{/if}}

## 1. Two kinds of data, two roles

- **Your data as a merchant or visitor to our site** — we decide how it's used,
  so we are the **controller**. This policy covers it.
- **Your shop's customers' data** (their orders, accounts, reviews,
  subscriptions) — **your shop** decides how it's used, so **you** are the
  controller and we are your **processor**. We process it only to run your shop,
  under our [Data Processing Agreement]({{dpa_url}}). Shoppers should read the
  shop's own privacy policy and contact the shop first.

## 2. What we collect

| What | Examples | Why | Lawful basis (DPA s30) |
|---|---|---|---|
| Account details | Email, password (stored only as a secure hash), Google account ID and email if you sign in with Google (see section 3) | Create and secure your account | Contract |
| Shop and business details | Shop name, subdomain, store profile (phone, WhatsApp, email, address, city, hours, social links), custom domains | Run and publish your shop | Contract |
| Content you upload or generate | Products, pages, images, blog posts, AI-generated text and images | Host and display your shop | Contract |
| Billing | Billing email, plan, amounts (USD), Paystack customer and subscription references. **We never see or store your card number** | Charge for plans and AI credits | Contract; legal obligation (tax records) |
| AI use | Your messages to the assistant, attached images, the shop data the assistant reads to answer you, token counts and cost | Provide the AI assistant and bill credits | Contract |
| Connected services | API keys you give us for payment, SMS and email providers (stored encrypted) | Connect your shop to them | Contract |
| Security and technical data | IP address, browser, device, login times, rate-limit counters | Keep accounts secure, stop abuse | Legitimate interests |
| Communications | Emails you send us, support requests | Help you | Contract; legitimate interests |

We do not collect sensitive personal data (s2) about merchants, and we don't
need your ID number. Giving us account and billing details is **required** to
use Dukafi; without them we cannot provide the service. Everything else is
optional.

## 3. Signing in with Google

If you choose **Continue with Google**, Google asks your permission to share
basic profile information with Dukafi. We request only the `openid`, `email`
and `profile` scopes, which give us:

- your **Google account ID** (a number that identifies your Google account);
- your **email address** and whether Google has verified it;
- your **name** and **profile picture**, which Google includes with the
  profile scope.

**How we use it.** Only to create your Dukafi account and sign you in to it:
we match your Google account ID or email address to your account and, if
Google has verified the address, mark your email as verified. We store your
Google account ID and Google email address with your account. We do not store
your profile picture, and we do not ask for access to your contacts, Gmail,
Drive, calendar or any other Google data.

**What we don't do.** We do not sell Google user data, use it for advertising
or to build advertising profiles, share it with anyone except the service
providers that run Dukafi for us (section 5), or use it to train AI models.
People at Dukafi read it only when you ask us for help, for security or abuse
investigations, or when the law requires.

**Limited Use.** Dukafi's use and transfer of information received from Google
APIs adheres to the
[Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy),
including the Limited Use requirements.

**Removing it.** You can remove Dukafi's access at any time at
<https://myaccount.google.com/permissions>. To delete the Google data we hold,
close your account or email **{{privacy_email}}**; we delete it as set out in
section 7 (within {{account_deletion_days}} days of closing an account, and
from backups within {{backup_retention_days}} days).

## 4. AI assistant

When you use the assistant, your message, any images you attach, and the shop
data needed to answer (which can include **your customers' names, phone
numbers, emails and orders** if you ask about them) are sent to our AI
providers to produce a reply. {{#if ai_no_training}}We instruct providers not
to keep or train on this data.{{/if}} We do **not** store chat transcripts on
our servers — the conversation lives in your browser tab and is gone when you
close it. We keep short "shop memory" notes only when you ask the assistant to
remember something; you can delete them in the dashboard. The assistant does
not make decisions about you with legal effect (s35).

## 5. Who we share data with

We don't sell personal data. We share it only with service providers who help
us run Dukafi ("sub-processors"), listed with their countries at
[{{subprocessors_url}}]({{subprocessors_url}}): hosting and databases
(Railway), file storage, network and security (Cloudflare), website hosting
(Vercel), email (Resend), AI (OpenRouter and the model providers it routes
to), sign-in (Google), and billing (Paystack). We also disclose data when the
law requires it, for example to the ODPC, KRA or a court order.

## 6. Transfers outside Kenya

Our servers and most providers are outside Kenya: {{hosting_countries}}. We
transfer data under DPA s48–49 only where the provider is bound by contract
to protect it at least as well as Kenyan law requires, and we keep a record of
these transfers (General Regs reg 41). Ask us for details.

## 7. How long we keep it

| Data | How long |
|---|---|
| Account and shop | While your account is open, then deleted within {{account_deletion_days}} days of closing |
| Billing records | {{billing_retention_years}} years (tax law) |
| Security logs | {{log_retention_days}} days |
| AI usage records (no message text) | {{ai_usage_retention_months}} months |
| Backups | Overwritten within {{backup_retention_days}} days |

## 8. Your rights

Under the Data Protection Act 2019 you can:

- **be informed** about how we use your data (this policy);
- **access** your data — we reply within **7 days**;
- **correct** it — within **14 days**;
- **delete** it — within **14 days**, except what we must keep by law;
- **object** to or **restrict** processing — within **14 days**;
- **take your data with you** (portability) — within **30 days**;
- **withdraw consent** where we rely on it, at any time;
- **complain** to the ODPC at <https://www.odpc.go.ke>.

Email **{{privacy_email}}** from the address on your account. We may ask you
to confirm your identity.

## 9. Marketing

We send product news only if you opt in. Every message has a one-click
unsubscribe (and "STOP" for SMS). Service emails — verification, billing,
security — are not marketing.

## 10. Security

Passwords are hashed with bcrypt, sessions use secure HttpOnly cookies, provider
keys are encrypted, and connections use HTTPS. If a breach puts you at risk,
we will notify the ODPC within **72 hours** and tell you without undue delay
(s43).

## 11. Children

Dukafi is for businesses. You must be **18 or older** to open an account.

## 12. Cookies

See our [Cookie Policy]({{cookie_policy_url}}).

## 13. Changes

We'll post updates here and email you about significant changes at least
{{notice_days}} days before they take effect.

## 14. Contact

{{company_legal_name}}, {{registered_address}}.
Data protection contact{{#if dpo_name}} ({{dpo_name}}, Data Protection Officer){{/if}}: **{{privacy_email}}**.

---
<!--
Placeholders
{{company_legal_name}}  Dukafi's registered company name (eCitizen/BRS)
{{registered_address}}  registered office
{{odpc_registration_no}} ODPC certificate number
{{platform_domain}}     dukafi.app
{{privacy_email}}       e.g. privacy@dukafi.app
{{dpo_name}}            optional
{{dpa_url}} {{subprocessors_url}} {{cookie_policy_url}}
{{hosting_countries}}   from sub-processors.md (e.g. "the United States and the European Union")
{{account_deletion_days}} 30 suggested
{{billing_retention_years}} 5 suggested (confirm Tax Procedures Act)
{{log_retention_days}} 30–90 suggested
{{ai_usage_retention_months}} 24 suggested
{{backup_retention_days}} per Railway backup config
{{notice_days}} 14 suggested
{{ai_no_training}} true once data_collection=deny / ZDR set on all tiers (today only free tier)
{{effective_date}} {{policy_version}}
-->
