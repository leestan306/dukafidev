<!--
DRAFT — must be reviewed by a Kenyan advocate before publishing.
The merchant agreement. Accepted by click at signup (KICA s83J makes it binding);
store terms_version + accepted_at + IP hash on the admin (see implementation-plan.md).
The Data Processing Agreement and Acceptable Use Policy form part of these terms.
-->

# Terms of Service

**Effective:** {{effective_date}} · **Version:** {{terms_version}}

These terms are an agreement between you (the "Merchant", "you") and
**{{company_legal_name}}**{{#if company_reg_no}}, a company registered in Kenya
(no. {{company_reg_no}}),{{/if}} of {{registered_address}} ("Dukafi", "we"). By creating
an account or ticking "I agree" you accept them. If you accept for a business,
you confirm you may bind it.

## 1. What Dukafi is

Dukafi lets you build and run an online shop: a website on
`<your-name>.dukafi.store` or your own domain, products, orders, payments
through providers you connect, email and SMS through providers you connect,
and an AI assistant. **You** sell to your customers; Dukafi is not a party to
your sales, does not hold your customers' money, and is not a payment
service provider.

## 2. Your account

- You must be at least 18 and give true details.
- Keep your password and API tokens safe; you are responsible for activity on
  your account, including by team members you invite and AI tools you connect
  (e.g. via MCP).
- Tell us at {{security_email}} straight away if you suspect misuse.

## 3. Plans, billing and AI credits

- Prices are in **US dollars (USD)**, shown at {{pricing_url}}, and charged
  through Paystack {{billing_interval_text}} in advance. Your bank may convert
  to KES and charge fees; that's between you and your bank.
- **Free trial:** {{trial_text}}.
- **Renewal:** plans renew automatically until you cancel. Cancel anytime in
  **Settings → Billing**; you keep paid features until the period ends. We
  don't refund part-periods except where the law requires or we say so.
- **Price changes:** we'll give at least {{price_notice_days}} days' notice by
  email. Continued use after that is acceptance; you can cancel before.
- **AI credits** pay for AI usage. They belong to your user account (not to a
  shop) and {{#if credits_roll_over}}do not expire{{else}}expire
  {{topup_expiry_text}}{{/if}}. Purchased credits are non-refundable, have no
  cash value and can't be transferred. Usage is metered from the AI provider's
  cost times our published rate.
- **Taxes:** prices {{#if vat_inclusive}}include{{else}}exclude{{/if}} VAT /
  digital service tax where applicable.
- **Unpaid fees:** if a payment fails we'll tell you. If a paid period is not
  renewed within {{grace_days}} days after it ends, your shop loses the paid
  plan's features and limits.

## 4. Your content and your shop

- **You own your content** — products, text, images, logos, and your
  customers' data.
- You give Dukafi a non-exclusive, worldwide, royalty-free licence to host,
  copy, process, display and adapt your content **only to provide and improve
  the service** (e.g. resize images, publish pages, cache them on the CDN).
  This ends when you delete the content or your account, except for backups
  until they expire.
- **Templates, sections, themes, drawings and placeholder images** we provide
  stay ours. You may use them on your Dukafi shop for as long as you're a
  customer. You may not resell or redistribute them as templates.
- If you publish your site as a **public template**, you let other merchants
  copy its design (not your products, customers or orders).
- **AI-generated content:** as between you and us, output the assistant makes
  for you is yours to use, subject to the AI providers' terms. AI can be wrong
  or resemble existing works; **review everything before you publish**. You
  are responsible for what you publish, including prices and product claims
  (Consumer Protection Act 2012 ss12–13).
- You are responsible for having the rights to everything you upload.

## 5. Your legal duties as a seller

You are the seller and the **data controller** of your customers' data. You
must:

- follow Kenyan law, including the Consumer Protection Act 2012, the Data
  Protection Act 2019 and tax law;
- publish accurate shop policies (we generate drafts from your settings — you
  must check them);
- **register with the ODPC** if your business must;
- get **consent before sending marketing** SMS or email, and honour opt-outs;
- only connect payment accounts (M-Pesa Till/Paybill, Paystack, etc.) that
  belong to your business.

## 6. Customer data and our role

For your customers' personal data we act as your **processor** under the
[Data Processing Agreement]({{dpa_url}}), which is part of these terms.

## 7. Acceptable use

You must follow our [Acceptable Use Policy]({{aup_url}}). It lists what you
may not sell or do.

## 8. Third-party services

Payment, SMS, email, domain and AI providers you connect have their own terms
and fees. We're not responsible for their service, outages, or decisions
(e.g. a payment provider holding funds).

## 9. Availability and support

We aim for high availability but don't promise uninterrupted service.
Planned maintenance will be announced where possible. Support: {{support_email}}.

## 10. Suspension and termination

- **You** can close your account at any time, in Settings or by emailing
  {{support_email}}. Export your data first.
- **We** may suspend or remove a shop or content, with notice where
  reasonable, if you break these terms or the AUP, don't pay, create a legal or
  security risk, or a court or regulator requires it. For serious breaches
  (fraud, illegal goods, phishing, child abuse material) we may act without
  notice.
- After closure we keep your data for {{export_window_days}} days so you can
  export it, then delete it, except what the law requires us to keep.

## 11. Warranties and liability

- The service is provided "as is" and "as available", to the extent the law
  allows.
- Neither party is liable for indirect or consequential loss, lost profits or
  lost data (beyond our backup duties).
- Our total liability in any 12 months is limited to the **fees you paid us in
  those 12 months** (or USD {{min_liability_cap}} if greater).
- Nothing limits liability that can't be limited by law, including for fraud
  or death or personal injury caused by negligence.

## 12. Indemnity

You'll compensate Dukafi for claims from your customers or third parties
arising from your products, your content, your breach of these terms, or your
breach of law.

## 13. Changes to these terms

We'll email you at least {{notice_days}} days before material changes. If you
don't agree, you can close your account before they take effect.

## 14. Governing law and disputes

These terms are governed by the **laws of Kenya**. We'll first try to resolve
any dispute by good-faith discussion for 30 days{{#if mediation}}, then
mediation in Nairobi{{/if}}. Otherwise the **courts of Kenya** have exclusive
jurisdiction.

## 15. General

These terms, the DPA, the AUP and the Privacy Policy are the whole agreement.
If a part is unenforceable the rest stands. You can't transfer this agreement
without our consent; we may transfer it to a successor business with notice.
Notices to you go to your account email; to us at {{legal_email}}.

<!--
Placeholders: company_legal_name, company_reg_no, registered_address,
pricing_url, billing_interval_text ("monthly or yearly"), trial_text (from
BillingPlans trial grants), price_notice_days (30), credits_roll_over (bool),
topup_expiry_text ("12 months after purchase"), vat_inclusive (bool),
grace_days (7), export_window_days (30), min_liability_cap (100),
notice_days (14), mediation (bool), support_email, security_email, legal_email,
dpa_url, aup_url, effective_date, terms_version.
Code facts this relies on: USD billing via Paystack (services/billing_plans.rb:483-524);
AI credits ledger (migrations 069/074); public templates (migration 105).
-->
