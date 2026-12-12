# Production checklist

Updated 12 December 2026, India time. **Public beta** is the current release mode. Full production approval is pending. [Open the website](https://web-staging-0695b24d.up.railway.app) and check the [active stage and revision](https://web-staging-0695b24d.up.railway.app/api/health).

## 13 December · current controls

- [x] Published the authorized subset of original articles and official dates. Verified anonymous access to 14 stories and 49 events, with no visible IPOs, quotes or filings. Confirmed the invited email. TOTP and production authorization remain pending.

- [x] Verified private India and PR #1 intake against anonymous RLS. See [TASKS.md](TASKS.md) for counts, dated test evidence and current deployment.
- [x] Cloudflare $1 budget alert enabled and a daily Railway cost watch configured. Neither enforces a hard cap.
- [x] Rehearsed encrypted recovery, checksums and access controls on disposable PostgreSQL. [Hosted backup](BACKUP.md) remains a separate owner dependency.
- [ ] Complete [owner actions](OWNER_ACTIONS.md) before production. Keep beta noindex, public registration disabled, MFA enforced, paid functions, ads, AI, advice and GMP off.

## Research beta sprint · historical baseline

- [x] Confirmed an authenticated scheduled Board RSS import at 20:53 IST with Cloudflare, Railway and Supabase. The 15-minute schedule is active. Fifteen private records remained deduplicated. All other news collection, AI and automatic publication remain off.

- [x] Deployed [3505609](https://github.com/tasmay1/filing-desk-india/commit/35056094c18f1d0252d5cf20d313ea5be42f0173) to the existing Railway beta. [Website checks](https://github.com/tasmay1/filing-desk-india/actions/runs/48987579081) passed. External probes confirmed the revision, 16 public routes, account and archive restrictions, noindex, offline controls, working calendar reminders and 30 distinct sourced calendar entries.

- [x] Verified 23 public tables with RLS enabled, 34 policies and no anonymous write grants. Security and health advisors reported no findings. Fifteen release drafts remained private during live URL checks.
- [x] Applied the seventh additive migration, rehearsed a disposable database restore, verified registration guard and RLS, and recorded the [source scope](SOURCE_PERMISSIONS.md).
- [x] Updated calculators, research, filing and news filters, preferences, PWA, social previews and private draft handling. See [sprint report](SPRINT.md).
- [ ] Verify outbound mail, hosted invitation and recovery, first admin MFA and emergency recovery before considering registration.
- [ ] Obtain provider rights and verified Indian records. Confirm publisher details and owner release approval before indexing. Keep external AI, payments, ads and commercial widgets off.

## Initial public beta verification

- [x] Implemented the non-indexed public beta separately from the Basic-protected staging mode and approved production mode. The financial data permission checks are unchanged.
- [x] Applied the sixth migration. Confirmed the live invitation-only guard, zero anonymous write grants, zero visible articles and two private drafts. The Supabase security advisor returned no findings.
- [x] Checked the optimized beta build against hosted Supabase using 14 anonymous page checks, both Chromium widths, archive denial, noindex, private routes, scheduler security and registration restrictions. The local staging challenge and production isolation tests also passed.
- [x] Railway deployment 22d9c12f-3990-424f-98bf-fe8aa6dc226b reached SUCCESS on [revision d83e943](https://github.com/tasmay1/filing-desk-india/commit/d83e9432e4dad18298692400be5e11e6c3f36928). [GitHub checks](https://github.com/tasmay1/filing-desk-india/actions/runs/48965064826) passed. The external health endpoint returned 200 and reported beta. Home returned 200 with no Basic challenge. The anonymous browser run passed at 390 px and 1440 px, including search, calculators, registration closure and recovery form visibility. The test now waits for hydration on the profile page.
- [x] All 14 standard routes and four additional policy pages opened without credentials. The two real draft URLs and source ZIP returned 404. Account and admin routes redirected to sign-in. A missing scheduler credential returned 401. A valid credential returned paused. The live sitemap had no links. The desktop and mobile checks examined 19 client scripts each. A 502 occurred on a deployment health check during startup. Subsequent health checks succeeded. The reviewed application and build log samples showed no private credentials.
- [x] Railway reported a trial balance of $5 and current and projected bills of $0. There was no configured usage alert or hard cap in the bill response. Monitor actual usage. Public traffic can exhaust the trial allowance.
- [ ] Before full production release, complete the remaining checks below. [Beta runbook](PUBLIC_BETA.md) includes the actual hosted verification commands, access controls and rollback.

## Earlier private staging verification

- [x] Railway connected to the private main branch and reported SUCCESS after a build and a subsequent credential update. The external HTTPS address returned 401 without the review password. With that login, the home page and desk API returned 200. The API returned the available state with zero items across all five collections. The two private drafts did not appear.
- [x] Verified matching revision, HSTS, CSP nonce, noindex, robots exclusion, an empty staging sitemap, anonymous admin redirect, ZIP denial and disabled billing. The public scheduler endpoint rejected an unsigned POST with 401. A sampled set of 81 service requests had zero 5xx responses. The deployment log sample had two npm configuration warnings and no detected raw staging credentials.
- [x] All 14 reviewed hosted pages returned HTTP 200 with the staging login and noindex. The homepage had the expected Organization metadata. No staging password, scheduler credential or checked demo markers were present in the responses. The markets page explicitly reported unavailable data.
- [x] Checked Chromium at 390 px and 1440 px on the actual Railway URL. Both home and profile pages loaded without horizontal overflow or reported CSP violations. The recovery form appeared at both sizes. One home sample per width measured LCP of 2,948 ms and 2,564 ms respectively, above the 2.5 s target. These are lab samples. Recheck under representative traffic and devices.
- [x] The staging server rejected a missing CAPTCHA token. An empty callback returned the failure state. Hosted Supabase read-only Auth and REST tests passed again. The supplied editorial email was saved without inferring a publisher identity or grievance contact.
- [x] Cloudflare accepted the scheduled-only Worker. Read back a 15-minute cron, secret binding, correct HTTPS origin, disabled public routes and PAUSED=true. The handler run independently against Railway authenticated and returned paused. No actual import is claimed.

## Earlier baseline verification · historical counts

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
- [ ] The server secret is configured. Verify provider permissions before enabling collection in a separately reviewed environment. Exercise a permitted feed through the protected endpoint, observe two scheduled executions, measure CPU, review failure alerts and check the emergency pause.
- [ ] Confirm external backup and recovery of real managed Auth, storage and data, abuse controls, log redaction, cost alerts, production load, SEO schema checks and field Core Web Vitals including INP.
- [ ] Approve release revision and create the production deployment. Verify an independent public browser before sharing its URL. Configure Search Console and submit the sitemap only then.
- [ ] Optional after separate authorization, test Google AI Studio with permitted source content, Razorpay sandbox, licensed market data and monetization. No live AI, ads, payments, trading recommendations, GMP or unlicensed feeds were enabled.
