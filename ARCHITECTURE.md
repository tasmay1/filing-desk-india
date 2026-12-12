# Architecture

## Runtime

The npm monorepo uses Next.js 16.5.1, React 19.3.1, TypeScript 6.0.3, Tailwind CSS 4.3.5 and Supabase. Versions were checked against the package registry during restoration. ESLint 9 is retained for compatibility with the pinned Next.js lint configuration.

The website runs on Node 24. The Geist and Source Serif 4 families are served locally. The editorial images are bundled WebP illustrations. This is a compatible low-cost alternative to deploying Next.js directly on Cloudflare Workers. The independent scheduled worker calls the protected collection endpoint over HTTPS. A Cloudflare/OpenNext deployment requires separate compatibility validation.

## Financial data

Public pages read through an anonymous Supabase client, even when the viewer is an administrator. Row-level policies limit records to current authorized sources, published articles and verified financial records. Public data fetches bypass caching so source revocation takes effect on the next request.

The shared `/api/v1/desk` response contains news, IPOs, filings, events and quotes with a state of available, unavailable or unconfigured. It never returns development examples. The website uses a separate development-only fixture boundary.

Reads are bounded to 250 records per financial section and 500 calendar events. The current global search covers the loaded public records. Provider pagination and long-term data warehousing require a later expansion. Chart history is limited to the current snapshot. Dedicated article, IPO and filing routes also query by identifier for links outside the loaded list.

PostgreSQL stores monetary fields as fixed-precision numeric values. Calculator results are estimates calculated with JavaScript floating-point arithmetic. Market quote API values are returned as decimal strings.

## Authentication and permissions

Supabase SSR uses HTTP-only session cookies and secure cookies in production. The request proxy refreshes sessions on account, news and administrative routes. The public news records and personal category selections are loaded separately. The development demo stores its own local topic and saved-item lists, separate from Supabase. Every mutation independently verifies the authenticated account and, for publishing, the administrator role. Client-supplied metadata cannot assign administrator roles.

Public, account and administrative operations each have database row-level policies. Administrator forms allow only declared fields. Record updates include an expected timestamp to avoid silently overwriting concurrent edits.

## Editorial integrity

Imported news enters as a draft. Non-news imported records receive no verification timestamp. Administrative publication requires a currently authorized source. Published article changes require a correction or retraction note and preserve the prior revision. Retractions disappear from public reads.

## Scheduling

The Node collection endpoint validates its bearer secret, claims a bounded number of jobs using a database lease, rejects unapproved feed hosts and redirects, limits response size, validates records and uses deduplication identifiers. Failed jobs receive exponential backoff. Existing records are preserved during duplicate imports. Partial jobs can be retried safely through unique identifiers.

Only operator-approved HTTPS hosts are eligible. DNS screening rejects private addresses and unsupported IPv6 destinations. Provider-controlled DNS and commercial authorization remain part of source review.

## Integrations

External advertisements, live payments, GMP, analytics and notification delivery remain disabled. Social media drafts are editable text and are never published automatically. Android can use the shared contracts and API in a future Expo application.

## Recovery

This source tree replaces the inaccessible workspace copy and uses a consolidated initial migration. Use it on a fresh database. An existing deployment using earlier migrations needs a reviewed compatibility migration before applying this revision.

## Phase 2 deployment boundary

The reviewed build keeps the full Node.js runtime. The collector depends on Node HTTPS socket address pinning, DNS, cryptography, service credentials and PostgreSQL leases. Cloudflare serves as an independent timer. The default Worker is paused. The locked staging site uses a password, noindex, an empty sitemap and no development download. The health route tests the stage configuration. A separate release probe verifies the deployed commit and API. The dashboard reads storage only for an active MFA administrator. Infrastructure costs remain manual entries.

Only a server-side service key can reserve AI quota, complete leased work or process sandbox payment events. A role membership and current AAL2 session are required for administration. Privileged database operations use an internal schema, explicit role checks, qualified objects and restricted execute grants. Production imports are validated drafts and financial records stay invisible without review. See DEPLOYMENT.md for credential rotation and recovery.
