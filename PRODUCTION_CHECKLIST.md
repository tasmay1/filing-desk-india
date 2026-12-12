# Production checklist

Updated 12 December 2026, India time. **Private staging is online. Public production is pending.** The source archive is available only through the owner's separate backup channel.

## Open the current deployment

1. Open [Railway web → Variables](https://railway.com/project/5aaf29f5-66bd-411c-be66-795284e11358/service/433234ed-c5f5-42cb-aa95-691cd394af67?environmentId=3463ef36-74de-4ea8-9ac2-6e33b2b52689) and reveal `STAGING_PASSWORD` privately. Use username **review** at [Filing Desk India staging](https://web-staging-0695b24d.up.railway.app).
2. [Health](https://web-staging-0695b24d.up.railway.app/api/health) reported stage staging and application revision `a84678244836` at verification. The latest documentation and external checks can change independently of the deployed web application.
3. Use [Owner actions](OWNER_ACTIONS.md) for exact callback URLs, credentials and approvals. Follow [Deployment and rollback](DEPLOYMENT.md) for the release procedure.

## Verified on hosted staging

- [x] Railway connected to the private main branch and reported SUCCESS after a build and a subsequent credential update. The external HTTPS address returned 401 without the review password. With that login, the home page and desk API returned 200. The API returned the available state with zero items across all five collections. The two private drafts did not appear.
- [x] Verified matching revision, HSTS, CSP nonce, noindex, robots exclusion, an empty staging sitemap, anonymous admin redirect, ZIP denial and disabled billing. The public scheduler endpoint rejected an unsigned POST with 401. A sampled set of 81 service requests had zero 5xx responses. The deployment log sample had two npm configuration warnings and no detected raw staging credentials.
- [x] All 14 reviewed hosted pages returned HTTP 200 with the staging login and noindex. The homepage had the expected Organization metadata. No staging password, scheduler credential or checked demo markers were present in the responses. The markets page explicitly reported unavailable data.
- [x] Checked Chromium at 390 px and 1440 px on the actual Railway URL. Both home and profile pages loaded without horizontal overflow or reported CSP violations. The recovery form appeared at both sizes. One home sample per width measured LCP of 2,948 ms and 2,564 ms respectively, above the 2.5 s target. These are lab samples. Recheck under representative traffic and devices.
- [x] The staging server rejected a missing CAPTCHA token. An empty callback returned the failure state. Hosted Supabase read-only Auth and REST tests passed again. The supplied editorial email was saved without inferring a publisher identity or grievance contact.
- [x] Cloudflare accepted the scheduled-only Worker. Read back a 15-minute cron, secret binding, correct HTTPS origin, disabled public routes and PAUSED=true. The handler run independently against Railway authenticated and returned paused. No actual import is claimed.

## Verified locally and in connected services

- [x] Audited the existing checkout at d4c2297. Preserved Git history and the original design. Confirmed a private GitHub repository and pushed the release branch. Added history scanning, CI and a manually gated deployment workflow. Both GitHub Actions push runs for the deployed revision a846782 passed. Results for later updates are available in the repository Actions tab.
- [x] Supabase Free, existing Tokyo region, PostgreSQL 17.12. Verified no existing app tables, migrations or accounts before setup. Applied the two original migrations in order and three additional migrations. Version prefixes match hosted history.
- [x] All 22 public tables have RLS policies. The final hosted count is 33 policies, including the service-only webhook policy. The Supabase security and health advisors returned zero findings. Hosted grant tests showed anonymous writes blocked, no ordinary-user admin access, and no reader access to quota or scheduler mutations. The performance advisor noted an unused index and overlapping permissive policies. Review query plans with real traffic before removing indexes or consolidating policies.
- [x] Hosted Auth settings showed email signup and confirmation enabled. Read-only tests checked Auth and REST access and denied private endpoints. Google OAuth remains off.
- [x] Two 9 December Federal Reserve release links and RSS metadata were verified against original pages. Saved as private drafts. Anonymous readers see zero articles. A fresh read of the monetary feed parsed 15 dated records in memory. Two RBI source links were checked against official pages and recorded with their unchanged RSS timestamps. The importer rejected the missing time zone. Eight provider candidates are recorded. All publication and automated source switches remain off. No fictional hosted financial records.
- [x] Railway trial still reported a $5 credit balance and $0 current bill at verification. No paid plan was enabled. Created private project, web service, staging environment, HTTPS hostname reservation, host variables, staged login and cron secret. No paid billing activation. Railway one-minute samples in the first hour peaked at approximately 0.43 GB of the 1 GB memory limit. This initial observation does not predict capacity under load.
- [x] Cloudflare Turnstile managed widget created and its hostname checked. Wrangler 4.173.1 dry run passed.
- [x] Node 24, npm 11, ESLint, TypeScript, 20 application/shared tests, two Worker tests and 26 desktop/mobile Chromium tests passed. npm reported no known dependency vulnerabilities. A credential scan covered the Git history and staged files.
- [x] PostgreSQL access tests, admin and ordinary account erasure, lease expiry protection, retries, AI daily/monthly quotas, duplicate detection, sandbox webhook replay and local pg_dump/pg_restore with repeat tests passed.
- [x] Disposable GoTrue, PostgREST and PostgreSQL integration passed registration, sign-in, logout, AAL2 authenticator enrollment, reader restrictions, admin publication, source withdrawal, saved items and account deletion.
- [x] Production build and isolation passed. Checked 12 page types, missing sample paths, download denial, CSP nonce, noindex, sitemap, production client bundles, sandbox billing gate and unconfigured scheduler. Standalone local staging test used the hosted Supabase API with indexing blocked. One local Chromium sample at 390 px measured LCP 1,156 ms and CLS 0.00026. At 1440 px LCP was 1,116 ms and CLS 0.00431. No overflow or CSP violations in those samples. These observations do not measure production visitors.

## Pending before release

- [ ] Verify custom SMTP, real signup, confirmation, recovery, CAPTCHA, owner TOTP and deletion in a controlled hosted test. Configure optional Google sign-in if credentials are provided. Confirm HTTPS callback allowlists.
- [ ] Verify the supplied editorial mailbox and obtain publisher identity, address, jurisdiction, grievance contacts, retention policy, approved policy text and applicable legal review. Supply reviewed Indian news and prospectus-backed IPO records. Validate publication rights for article pages and the public API. No automatic publication.
- [ ] Set the server-only Supabase secret in Railway and verify provider permissions. Exercise a permitted feed through the protected endpoint, observe two scheduled executions, measure CPU, review failure alerts and check the emergency pause.
- [ ] Confirm external backup and recovery of real managed Auth, storage and data, abuse controls, log redaction, cost alerts, production load, SEO schema checks and field Core Web Vitals including INP.
- [ ] Approve release revision and create the production deployment. Verify an independent public browser before sharing its URL. Configure Search Console and submit the sitemap only then.
- [ ] Optional after separate authorization, test Google AI Studio with permitted source content, Razorpay sandbox, licensed market data and monetization. No live AI, ads, payments, trading recommendations, GMP or unlicensed feeds were enabled.
