# Production checklist

Status on 12 December 2026 • **Public launch on hold**

- [x] Read the existing tree at d4c2297, check lockfile and workspace versions. Baseline SQL and 14 unit tests passed locally.
- [x] Confirm private GitHub destination, preserve history and work on a separate branch.
- [x] Verify the existing Supabase Free project in Tokyo had no user tables, migration history or accounts. Apply website then market_editor. Confirm 19 tables have RLS.
- [ ] Apply and verify additional security controls after disposable tests.
- [ ] Review publisher identity, policies, content, source rights and usage limits.
- [ ] Verify email delivery, recovery, MFA and authentication on hosted staging.
- [ ] Verify the staging build, backup restoration and service limits before launch.
- [ ] Obtain explicit release approval. Keep Railway deployment and DNS deferred per owner.

## Release candidate verification

- [x] Added MFA, permission, quota, ingestion, sandbox billing and audit migrations. Applied five total migrations to the connected Free project. All 22 public tables have RLS and policies. The hosted security advisor reported no findings after the final migration.
- [x] Hosted read-only Auth and Data API checks. Email registration and verification are enabled. Anonymous requests cannot read protected records. A non-admin role cannot access contract or audit data.
- [x] Restored a disposable PostgreSQL 17 dump and reran policies, erasure, retries, quotas and sandbox billing checks.
- [x] Validated the optimized Node build, desktop and mobile browser flows, local GoTrue MFA, API access, deletion and production isolation.
- [x] Verified a local password-protected production build against the hosted database. The site has no public launch content. No external staging or public URL verified yet.
- [x] Reviewed eight candidate providers. All remain disabled. Verified the official Federal Reserve RSS parser in memory. Worker bundle passed a local dry run.
- [ ] Connect Railway Free, confirm account limits and test the externally hosted staging origin.
- [ ] Configure the actual hostname in Supabase Auth, enable custom SMTP and Turnstile, verify email and password recovery, and grant a verified owner account MFA-protected access.
- [ ] Supply publisher identity, business address, grievance officer, contact channels, retention schedule, reviewed articles, verified IPO records, and legal and source approvals.
- [ ] Set production release flags only after staging, security and content checks. Confirm external HTTPS, canonical domain, crawl rules, indexing and rollback.
- [ ] Activate individual licensed sources and Cloudflare scheduling after observing the first successful protected run. AI, advertising, live payments, recommendations, GMP and unlicensed data stay off.
