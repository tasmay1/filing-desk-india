# Production checklist

Updated 12 December 2026, India time. **Public launch remains blocked.** No working public or external staging URL has been verified. The private Cloud download link is for project backup only.

## Owner access and launch order

1. [GitHub installations](https://github.com/settings/installations) → Railway → Configure → add **tasmay1/filing-desk-india** under selected repositories. Keep other access unchanged. If the integration is absent, install Railway from the Source tab in the [staging service](https://railway.com/project/5aaf29f5-66bd-411c-be66-795284e11358/service/433234ed-c5f5-42cb-aa95-691cd394af67?environmentId=3463ef36-74de-4ea8-9ac2-6e33b2b52689). Railway returned “User does not have access to the repo.” No build started.
2. [Cloudflare profile](https://dash.cloudflare.com/profile) → verify account email. The Worker upload was refused with error 10034. Use the existing **Filing Desk India staging** widget under Turnstile. Enter its secret in [Supabase Auth](https://supabase.com/dashboard/project/abqnflbykuoytalagqcu/auth/providers) under CAPTCHA protection. Keep secrets out of source and messages.
3. Complete [Founder actions](OWNER_ACTIONS.md) and [Deployment and rollback](DEPLOYMENT.md). The email and publishing steps need genuine owner details. No fee or public launch is authorized by checking a box.

## Verified locally and in connected services

- [x] Audited the existing checkout at d4c2297. Preserved Git history and the original design. Confirmed a private GitHub repository and pushed the release branch. Added history scanning, CI and a manually gated deployment workflow. Local test results are separate from GitHub Actions results.
- [x] Supabase Free, existing Tokyo region, PostgreSQL 17.12. Verified no existing app tables, migrations or accounts before setup. Applied the two original migrations in order and three additional migrations. Version prefixes match hosted history.
- [x] All 22 public tables have RLS policies. 32 policies total. The hosted security advisor reported zero findings. Hosted grant tests showed anonymous writes blocked, no ordinary-user admin access, and no reader access to quota or scheduler mutations. The performance advisor noted an unused index and overlapping permissive policies. Review query plans with real traffic before removing indexes or consolidating policies.
- [x] Hosted Auth settings showed email signup and confirmation enabled. Read-only tests checked Auth and REST access and denied private endpoints. Google OAuth remains off.
- [x] Two 9 December Federal Reserve release links and RSS metadata were verified against original pages. Saved as private drafts. Anonymous readers see zero articles. Eight provider candidates are recorded. All publication and automated source switches remain off. No fictional hosted financial records.
- [x] Railway trial workspace had no paid plan and $5 of remaining credits at setup. Created private project, web service, staging environment, HTTPS hostname reservation, host variables, staged login and cron secret. No paid billing activation. Checked Railway configuration field names against the published schema.
- [x] Cloudflare Turnstile managed widget created and its hostname checked. Worker configured for a paused 15-minute schedule. Wrangler 4.173.1 dry run passed.
- [x] Node 24, npm 11, ESLint, TypeScript, 20 application/shared tests, two Worker tests and 26 desktop/mobile Chromium tests passed. npm reported no known dependency vulnerabilities. A credential scan covered the Git history and staged files.
- [x] PostgreSQL access tests, admin and ordinary account erasure, lease expiry protection, retries, AI daily/monthly quotas, duplicate detection, sandbox webhook replay and local pg_dump/pg_restore with repeat tests passed.
- [x] Disposable GoTrue, PostgREST and PostgreSQL integration passed registration, sign-in, logout, AAL2 authenticator enrollment, reader restrictions, admin publication, source withdrawal, saved items and account deletion.
- [x] Production build and isolation passed. Checked 12 page types, missing sample paths, download denial, CSP nonce, noindex, sitemap, production client bundles, sandbox billing gate and unconfigured scheduler. Standalone local staging test used the hosted Supabase API with indexing blocked. One local Chromium sample at 390 px measured LCP 1,156 ms and CLS 0.00026. At 1440 px LCP was 1,116 ms and CLS 0.00431. No overflow or CSP violations in those samples. These observations do not measure production visitors.

## Pending before release

- [ ] Verify an actual successful Railway build, staging HTTP challenge, authenticated pages, matching deployed revision, noindex, TLS and API over the externally reachable hostname. No public traffic until verified.
- [ ] Verify custom SMTP, real signup, confirmation, recovery, CAPTCHA, owner TOTP and deletion in a controlled hosted test. Configure optional Google sign-in if credentials are provided. Confirm HTTPS callback allowlists.
- [ ] Obtain verified owner details, grievance contacts, retention policy, approved policy text and applicable legal review. Supply reviewed Indian news and prospectus-backed IPO records. Validate publication rights for article pages and the public API. No automatic publication.
- [ ] Upload and test Worker on Free after verification. Configure the server secret exclusively in Railway. Exercise a permitted feed through the protected endpoint, observe two scheduled executions, measure CPU, review failure alerts and check the emergency pause.
- [ ] Confirm external backup and recovery of real managed Auth, storage and data, abuse controls, log redaction, cost alerts, production load, SEO schema checks and field Core Web Vitals including INP.
- [ ] Approve release revision and create the production deployment. Verify an independent public browser before sharing its URL. Configure Search Console and submit the sitemap only then.
- [ ] Optional after separate authorization, test Google AI Studio with permitted source content, Razorpay sandbox, licensed market data and monetization. No live AI, ads, payments, trading recommendations, GMP or unlicensed feeds were enabled.
