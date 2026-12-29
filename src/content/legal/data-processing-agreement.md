<!--
DRAFT — must be reviewed by a Kenyan advocate.
Dukafi as PROCESSOR of each shop's customer data. Incorporated into the Terms
of Service (accepted at signup). Structured to meet DPA 2019 s42 and General
Regulations reg 24 (required contents) and reg 25 (sub-processors).
-->

# Data Processing Agreement

**Effective:** {{effective_date}} · **Version:** {{dpa_version}}

This agreement is between the merchant ("**Controller**", "you") and
**{{company_legal_name}}** ("**Processor**", "Dukafi"). It forms part of the
Terms of Service and applies whenever Dukafi processes personal data on your
behalf. Words like *personal data*, *processing*, *data subject* and *data
breach* mean what they mean in the Data Protection Act 2019 ("DPA").

## 1. Subject matter, duration, nature and purpose (reg 24(2)(a)–(c))

- **Subject matter:** hosting and running your online shop.
- **Duration:** as long as you have a Dukafi account, plus the export window
  and backup expiry in §9.
- **Nature:** storing, organising, displaying, transmitting, analysing,
  backing up and deleting data.
- **Purpose:** to provide the shop features you use: checkout and orders,
  customer accounts, payments and messages through providers you connect,
  reviews and comments, mailing lists, forms, analytics, and the AI assistant.

## 2. Data subjects and types of data (reg 24(2)(d)–(e))

| Data subjects | Personal data |
|---|---|
| Your customers | Name, email, phone, delivery addresses, order history, payment references (e.g. M-Pesa receipt numbers; **no card numbers**), account password hash, wishlist |
| Gift recipients | Recipient name, phone, delivery message |
| Reviewers and commenters | Name, email (comments), review/comment text, keyed hash of IP |
| Mailing-list subscribers | Email, name, phone, consent wording and time, unsubscribe time |
| People who fill in your forms | Whatever your forms ask for |
| Shop visitors | Daily-rotating anonymous visitor hash, pages viewed, referrer, campaign tags, country, device type |

No sensitive personal data is needed for ordinary shops. If your forms
collect sensitive data (health, children's data, etc.) you must tell us and
meet the DPA's extra conditions.

## 3. Your instructions (reg 24(2)(f))

We process this data only on your documented instructions: these terms, your
settings, and actions you or your team (including AI tools you connect) take
in the dashboard or API. If we think an instruction breaks the law we'll tell
you. We may process data without instructions only where Kenyan law requires
it, and we'll tell you unless the law forbids that.

## 4. Confidentiality (reg 24(2)(g))

Everyone at Dukafi who can access your data is bound by confidentiality and
accesses it only to provide, support or secure the service. Staff access to a
shop is logged.

## 5. Security (reg 24(2)(h); DPA s41)

We keep appropriate technical and organisational measures, including:
encrypted connections (HTTPS); passwords hashed with bcrypt; provider API
keys encrypted at rest; encrypted, HttpOnly session cookies; per-shop data
separation; rate limiting; IP addresses stored only as keyed hashes for
comments and subscriptions; access control by role; backups; and audit logs
of staff actions (Annex 2).

## 6. Sub-processors (reg 25)

You authorise the sub-processors listed at [{{subprocessors_url}}]({{subprocessors_url}}).
We'll give you **{{subprocessor_notice_days}} days' notice** by email before
adding or replacing one; you may object on reasonable data protection grounds,
and if we can't resolve it you may close your account and get a pro-rata
refund of prepaid fees. Each sub-processor is bound by written terms that
protect data at least as well as this agreement, and **we remain responsible
for them**.

Providers **you** connect (your M-Pesa/Daraja app, Paystack, Stripe, PayHero,
Africa's Talking, Twilio, your email sender, AI tools you connect via MCP) are
**your** processors or independent controllers, not our sub-processors. We
send them data only because you configured them.

## 7. AI assistant

When you or your team ask the AI assistant about orders or customers, the data
it reads is sent to our AI sub-processors to answer. {{#if ai_no_training}}We
require them not to retain it beyond the request or use it for
training.{{/if}} {{#if ai_pii_toggle}}You can turn off AI access to customer
data in **Settings → AI**.{{/if}}

## 8. Transfers outside Kenya (DPA s48–49; regs 40–41)

Our infrastructure is outside Kenya. You authorise transfers to the
countries listed for each sub-processor. We rely on appropriate safeguards
(written contracts with each sub-processor) and keep the record required by
reg 41(2), which we'll give you or the Data Commissioner on request.

## 9. Return and deletion (reg 24(2)(i))

When you close your shop you have **{{export_window_days}} days** to export
your data. We then delete it from live systems within
{{deletion_days}} days, and from backups as they expire (within
{{backup_retention_days}} days), unless Kenyan law requires us to keep it.

## 10. Helping you with your duties

- **Data subject requests:** we give you tools to find, export, correct and
  delete a customer's data. If a customer contacts us directly, we pass the
  request to you within **{{forward_request_days}} working days** and don't
  answer it ourselves unless you ask. (Remember: you must answer access
  requests within 7 days and correction/erasure within 14 days.)
- **Breaches:** we'll notify you **without undue delay and in any case within
  48 hours** of becoming aware of a breach affecting your data (DPA s43(3)),
  with what we know: what happened, data and people affected, likely
  consequences, and what we're doing. We'll help you notify the Data
  Commissioner within 72 hours and the affected people.
- **DPIAs and the ODPC:** we'll give you reasonable information for impact
  assessments and regulator enquiries.

## 11. Audits (reg 24(2)(j))

We'll make available information needed to show we meet this agreement,
including a security summary and the sub-processor list. You may audit once
a year with {{audit_notice_days}} days' notice, at your cost, under
confidentiality, in a way that doesn't expose other merchants' data.

## 12. Your duties as controller

You confirm you have a lawful basis for the data you put on Dukafi; you
publish a privacy notice to your customers (we provide a template that names
Dukafi as your hosting provider); you get consent before marketing; and you
register with the ODPC if the law requires.

## 13. Liability and law

Liability is as set out in the Terms of Service. This agreement is governed
by the laws of Kenya.

---

### Annex 1 — Sub-processors

The current list is published at [{{subprocessors_url}}]({{subprocessors_url}}).

### Annex 2 — Security measures

The measures in §5. A fuller written security summary is available on request
from {{privacy_email}}.
