# Filing Desk India · 13 December 2026 IST

Start with this file and the latest Git diff. Existing beta stays noindex, invitation-only and free of paid features.

## Current handoff · initial publication, 13 December 2026 IST

Owner authorized publication of this batch without a further editorial review. [News](https://web-staging-0695b24d.up.railway.app/news) and [the calendar](https://web-staging-0695b24d.up.railway.app/calendar?date=2026-12-14) are public on beta revision 6d729cb. Content was released directly in Supabase. No new build or hosting upgrade was needed.

- [x] Published 7 original PIB-backed stories and 7 RBI-backed stories. Corrected internal editorial notes, checked release dates, preserved AI flags, attributed the sources and linked primary notices. No new automated publication permission.
- [x] Published 13 RBI and 4 PIB Indian dates and 2 BLS US dates. There are 49 public calendar entries including the prior 30. Verified with anonymous queries and mobile Chromium. Homepage, all 14 news links in the feed, two article details with official citations, and the 14 December calendar passed. Five HTTP 200 responses, no overflow or runtime errors. Noindex remained active.
- [ ] One imported Fed write-up needs the existing MFA publication workflow. Fourteen raw Fed headlines are private. Eight MoSPI calendar candidates and seven IPO records need source-specific rights. Quotes, filing syndication, public signup, payments, advice and GMP stay off.
- Next action is to verify TOTP on the already confirmed owner account. Match the exact user before any role grant. Monitor daily feed retries and recheck time-sensitive reports against the next official releases.
- Changed hosted articles, calendar entries and source scopes. Updated TASKS.md, SOURCE_PERMISSIONS.md, OWNER_ACTIONS.md and PRODUCTION_CHECKLIST.md. Earlier counts below are historical.

## Checkpoint 1 · private intake and controls

- Completed on top of main ea2f3e6. Private hosted counts are 7 RBI reviews, 6 SEBI prospectus records, 13 India calendar entries and 12 research links. Anonymous checks returned zero of these. No new public records. Existing public calendar has 30 US dates.
- Changed files include the India migration and access tests, web feed adapters, admin review, editor, homepage, compact images, mobile lab, invitation command, backup scripts and preflight. See git show --stat for exact paths.
- Passed lint, types, unit, scheduler, invitation isolation, database, encrypted disposable recovery and tamper checks, production build and isolation, 26 browser checks and integration. Hosted timing and final revision checks pending. Baseline mobile p75 was 5.02 s.
- Cloudflare $1 budget email and daily Railway usage watch configured. No hard cap or purchases.
- Blocked on publishing approval, data rights, owner MFA, SMTP/DNS and an encrypted offsite backup destination. Full production stays closed.

## Current phase · Deep Research intake

Next action is to normalize PR #1 at 1ff9c00, reconcile duplicate sources, import only private rows and check the revised Social Worth offer. Then finish refresh controls, test and deploy to the existing beta.

## Checkpoint 2 · editorial intake complete

- Changed scripts/editorial-import.mjs, its tests, package.json and EDITORIAL_IMPORT.md. The importer validated and replayed the batch twice in disposable PostgreSQL with 8 stories, 12 events and 1 IPO, zero duplicates and zero anonymous records.
- Hosted PR #1 import added 7 PIB drafts and expanded the existing Fed headline. Checked individual PIB releases 2348278 and 2348691 for the two index leads. Added 12 Indian calendar candidates. All 5 US checks matched dates and times. Two IPOs already existed. Social Worth was added from the 540-page RHP and its retail correction. No new publication.
- Current totals are 15 original articles (8 drafts and 7 reviews), 14 other Fed metadata drafts, 7 IPOs (3 open windows, 3 upcoming, 1 closed), 25 private Indian dates, 12 discovery links and 30 public US dates. No approved allotment or listed evidence supplied.
- Next action is to connect the scoped refresh and check the mobile beta. No additional Deep Research library was supplied.

## Checkpoint 3 · release candidate

- Completed conditional GET for scoped feeds, daily official BLS iCalendar intake and hourly private IPO date rollover. Two more US releases are private, five deduplicated. No automatic listing or allocation inference. No new rights or subscriptions. Existing RLS handles editor-approved timed releases. Filing jobs wait on commercial permission.
- Changed the feed and BLS parsers, job gates, preflight, editor, mobile landing fallback, font priorities, scheduled_windows migration, SQL policies tests and scheduler, backup, owner, market and permission documentation. Added support for existing underscore BLS keys to the offline import tool. Targeted replay passed. Both new migrations applied.
- Final suite passed lint, type checks, 34 unit and 6 operational tests, PostgreSQL controls, encrypted backup restore, production build and isolation, 26 browser tests, GoTrue and PostgREST integration including TOTP, hosted RLS, staging and local beta. No paid-service activation.
- Next action is to pin the tested release on Railway, request the authorized single invitation, recheck public routes and mobile performance, then enable scoped jobs. Full launch remains on hold.

## Checkpoint 4 · public beta and invitation

- Railway web in staging serves beta [233b9bb](https://github.com/tasmay1/filing-desk-india/commit/233b9bbb94caecb43177a6dbdaf9730697d0e8b2). GitHub CI passed. The live suite verified HTTPS, 16 public routes, browser checks at 390 and 1440, registration controls, noindex, private routes, offline fallback and the archive block.
- Cold Chromium lab, five visits to the live homepage with cache disabled, 390 × 844 at 2× DPR, 4× CPU slowdown, 150 ms latency, 1.6 Mbps down and 750 kbps up. LCP median 1.400 s, p75 1.436 s, maximum 1.676 s. Earlier p75 5.020 s. No horizontal overflow. These are synthetic measurements and do not establish field Core Web Vitals.
- The initial Auth invite failed because the provider writes invited_at after insertion. Applied 20261212200337_invitation_commit_guard.sql with single-use, time-limited digest plus mandatory deferred invitation verification. Updated supabase/tests/{bootstrap,access}.sql and scripts/test-integration.mjs. Encrypted restoration, blocked direct signup, rollback on spoofed approval and six disposable integration checks passed. The live provider accepted the authorized invitation on the second attempt. Zero permits remain. Cleared temporary command and settings. No role was assigned. Verify confirmation and TOTP before granting access.
- Documentation updated in DEPLOYMENT.md, PUBLIC_BETA.md and OWNER_ACTIONS.md. Next action is to confirm the next scheduled jobs and post-switch probe.

## Checkpoint 5 · scheduled verification

- After a transient 502 during instance replacement, the fresh release probe passed HTTPS, revision, CSP, API, indexing, guard and hosted Auth checks. On 13 December at 01:38 IST, RBI ingestion succeeded and retained 10 unique links. OGD and BLS returned FEED_HTTP_ERROR from Railway on their first tick. Their initial manual imports remain intact. Both are next due on 14 December around 01:38 IST. The existing Board job last succeeded at 01:23 IST and was deferred by the three-lease concurrency cap.
- Changed apps/web/lib/{feed,ingestion,bls.test}.ts for transparent daily client identification, bounded error codes and an automatic pause after two consecutive failures. The targeted feed suite, lint and type checks passed. No additional external requests were forced. A successful scheduled refresh for the two daily sources is still unverified.
- Next action is to deploy the targeted collection fix, verify the public release and wait for owner confirmation and TOTP before any role change.

## Checkpoint 6 · pre-publication baseline, 13 December 2026 IST

**Phase:** owner verification and private editorial review. [Open the public beta](https://web-staging-0695b24d.up.railway.app/). Railway web, staging environment, deployment f7a11430-466c-42ae-92bf-5b81c58c72fd serves **6d729cbc792e42cc93ef5f829cd7a074c74d425d**. This documentation handoff does not change the running code.

- [x] [GitHub regression run](https://github.com/tasmay1/filing-desk-india/actions/runs/49020718233) succeeded before promotion to beta. The final remote probe confirmed HTTPS, exact release, access controls, data API, CSP, noindex, Auth and database guard. Desktop and mobile checks and throttled measurements in checkpoint 4 used identical frontend code.
- [x] Supabase final count is 22 drafts (8 original and 14 metadata shells), 7 original stories in review, 7 private IPOs, 25 private Indian and 2 private US schedule records, plus 12 private links. Anonymous totals are 30 pre-existing US dates, zero articles, IPOs, Indian dates, quotes or filings. No content was published this sprint.
- [x] Trial bill and projection $0, $0.03 metered Railway resource use, $5 balance at last check. No purchases. The checks are alerts only.
- [ ] **Exact next action:** owner accepts the invitation, sets a password and verifies TOTP. Independently match the confirmed UUID before the manual role grant. Do not grant from an email string or a pending invitation. Then review the CPI and wholesale price previews against the 14 December notices first.
- [ ] Check Data.gov.in and BLS on the next daily tick. If paused, review the bounded error code with the operator. Do not attempt to evade a denial. Verify revised dates and filings manually until permission and compatible endpoints are available.
- [ ] [Owner checklist](OWNER_ACTIONS.md) covers provider signup setting, email recovery, legal details, approvals and real offsite backup. Registration is blocked at application and database level. Live managed restoration, field performance, listing and allotment evidence, free exchange redistribution and production sign-off remain outstanding.

### Changed paths since ea2f3e6

```text
.env.example
BACKUP.md
DEPLOYMENT.md
EDITORIAL_IMPORT.md
FUTURE_FEATURES.md
MARKET_DATA_PROVIDERS.md
OWNER_ACTIONS.md
PRODUCTION_CHECKLIST.md
PUBLIC_BETA.md
ROADMAP.md
SCHEDULER.md
SOURCE_PERMISSIONS.md
TASKS.md
apps/web/app/admin/page.tsx
apps/web/app/desk.css
apps/web/app/layout.tsx
apps/web/app/page.tsx
apps/web/components/featured.tsx
apps/web/lib/bls.test.ts
apps/web/lib/bls.ts
apps/web/lib/editor.ts
apps/web/lib/feed.ts
apps/web/lib/india.test.ts
apps/web/lib/india.ts
apps/web/lib/ingestion.ts
apps/web/public/images/market-tower-compact.avif
apps/web/public/images/mumbai-compact.avif
apps/web/public/images/policy-compact.avif
package.json
scripts/archive-database.sh
scripts/editorial-import.mjs
scripts/editorial-import.test.mjs
scripts/invite-owner.mjs
scripts/invite-owner.test.mjs
scripts/mobile-lab.mjs
scripts/preflight.mjs
scripts/test-backup.sh
scripts/test-database.sh
scripts/test-hosted.mjs
scripts/test-integration.mjs
supabase/migrations/20261212155003_india_editorial_intake.sql
supabase/migrations/20261212195617_scheduled_windows.sql
supabase/migrations/20261212200337_invitation_commit_guard.sql
supabase/tests/access.sql
supabase/tests/bootstrap.sql
supabase/tests/controls.sql
```

## 13 December · public branding

Removed the visible deployment badge from the header, loading shell and offline cache. Updated the accessible name, app metadata, policy wording, offline cache version and release assertions. Internal stage, registration, authentication and indexing gates remain independent of the public identity. Next up are company links, scoped widget placement and release verification.

## 13 December · market and company placement

Added public company routes built from the anonymous desk, metadata, gated sitemap entries and search links. Scoped TradingView panels use the existing isolated loader. The public stage rejects every embed. No permission, quote or freshness was inferred from a reachable symbol page. Technical signals remain locked. Next action is isolated integration and browser checks.

## 13 December · launch candidate tested

- Website build, lint, types and 52 unit tests passed. The hosted-data loopback browser suite passed at 390 and 1440 pixels, including branding, offline fallback, draft denials, private routes, robots and the empty gated sitemap. The staging challenge and offline lazy frame creation passed with no layout overflow. A simulated vendor script timed out. Live TradingView rendering and price freshness remain unverified and blocked. See SOURCE_PERMISSIONS.md for the individual instrument checks.
- Company pages use only records from publicDesk. MTNL is linked from approved news. No change to the IPO tracker design, no release of the private offers, no new source permissions or financial records. Added a link to company coverage from approved IPO and filing details.
- Changed public branding, offline assets, scoped widget components, company routes and metadata, search and sitemap, tests, and release documentation. Next action is to deploy after GitHub validation, then probe the live pages and confirm the release ID.

## 13 December · main reconciliation

Retained the parallel IPO commits and the SEBI notice. Public listings, homepage and detail metadata now exclude unverified snapshots even when there are no approved issues. A production asset scan found a dormant snapshot chunk, so the standalone dashboard stays in source control without a route import. The production suite checks browser chunks for this regression. Added a regression check for a direct snapshot URL.

## 13 December · release checks after merge

The asset isolation test passed. Two browser assertions still expected the previous IPO page headings on main. Scoped navigation to the page heading and asserted the subscription summary and history individually. All four desktop and mobile cases passed. The hosted-data tests passed at 390 and 1440 pixels. A private sitemap rehearsal generated valid XML for 29 public paths including three companies and three filings. Live indexing stays locked.

## 13 December · verified release

- [x] GitHub [run 49062336847](https://github.com/tasmay1/filing-desk-india/actions/runs/49062336847) passed for cbec843. All 26 browser cases passed alongside production isolation, PostgreSQL restore, database access controls, TOTP enrollment and second-factor admin access tests.
- [x] Requested deployment of the verified main commit to the existing Railway web service. The previous deployment remained available during the build. No plan upgrade or paid product was requested.
- [x] Live HTTPS, gated sitemap, robots, admin redirect, disabled payments, anonymous routes, 390 and 1440 pixel browser checks passed on cbec843. The full detail-page sweep found two 404s for company names containing spaces. Fixed route decoding and expanded the hosted test to check names from filings, IPOs and news. A local production build now returns 200 for ICICI Bank Limited, HDFC Bank Limited and MTNL and 404 for an unknown company.

## 13 December · public release verified

- [x] [Filing Desk India](https://web-staging-0695b24d.up.railway.app/) is serving ff21c95d551c on the existing service. Railway deployment aa8f58f8-e3f1-4402-bb28-bc0ce5427ddc succeeded. [GitHub checks](https://github.com/tasmay1/filing-desk-india/actions/runs/49062815473) passed, including 26 browser cases, restore and second-factor administrator access.
- [x] Anonymous live testing passed for 16 public routes and all 20 detail pages across 14 articles, three filings and three companies. Confirmed the updated identity, 390 and 1440 pixel layouts, search, calculators, offline shell, administrator redirect, snapshot and draft denials, security headers, robots and gated sitemap. Fixed a stale test reference to the MTNL fixture in the standalone hosted check and reran it successfully. No application change after ff21c95.
- [x] Free trial retained with zero additional charges. No subscription, paid data or public signups enabled.
- [ ] Written TradingView commercial permission, actual widget rendering, per-symbol coverage and freshness remain unresolved. All public widgets and quotes are off. No verified public IPO records were available.

### TradingView frontend

- [x] Added public market-watch references and expanded the protected widget interface, including the India VIX candidate and company symbol overview. The Markets page links directly to TradingView for gainers, losers and sector performance.
- [x] Deployed commit `1fcb9e7` to the existing Railway service. Desktop Chromium and Pixel 7 verified the homepage, Markets and MTNL routes without TradingView network requests. Protected loopback browser checks covered activation, timing labels, attribution, light and dark themes, and responsive sizing with the provider offline.
- [ ] Enable eligible embeds after each widget and symbol is cleared for commercial use and quote timing is verified. Technical ratings also require recommendations clearance.
- [ ] Complete the publisher, administrator MFA, email recovery, backup and approval items in [Owner actions](OWNER_ACTIONS.md) before enabling indexing. Payments, technical recommendations and GMP remain disabled.
