# Filing Desk India · 13 December 2026 IST

Start with this file and the latest Git diff. Existing beta stays noindex, invitation-only and free of paid features.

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
