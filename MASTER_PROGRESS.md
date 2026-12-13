# Integration handoff · 13 December 2026

## Completed releases
- IPO lifecycle projections and tentative-date cues deployed.
- Test-only Razorpay checkout and subscription ledger deployed. Live payments are disabled. Credentials are missing.
- MFA-protected importer, dry run, source rights checks, audit log and rollback deployed.
- Gemini PR #3 merged at `ddd8528745ca2be193bbb3b839a737b07136954c`. It adds research documentation and private JSON datasets. No user-visible app code changed.

## Dataset counts and disposition
- IPOs: 23 total, 0 publication ready, 23 restricted.
- Filings: 47 total, 0 ready, 47 restricted.
- News: 46 total, 32 marked ready, 14 restricted.
- Calendar: 41 total, 16 marked ready, 25 restricted.
- No records were imported. Current database reads 14 published articles, 9 verified IPOs, 3 filings and 72 events.
- Review documentation supersedes earlier assumptions about approvals. Generic RBI items are not publishable because the source is not enabled and the RBI deep link requires written consent. Use only manually cleared RBI PRIDs. English PIB automatic collection and broad reproduction require additional confirmation. Public-domain source facts still require exact source and row mapping. Existing MFA import action remains required.
- No IPO or filing is ready. Do not add TradingView widgets. Its commercial rights and exact India symbol coverage are unresolved or denied. Direct users to official NSE/BSE pages.
- PR CI still reports a failure from a stale base commit, while the other check passed. The latest base checker validates all envelopes and reconciles their record counts without importing. The merged main run is still in progress at time of update.

## Next steps
1. Inspect the merged main CI result and deploy only if its tree introduces app changes. Confirm Railway health and public counts afterwards.
2. Have an MFA editor review source IDs, exact URLs, dates and rights for eligible Fed/BLS/PIB rows. Dry run then save private drafts. Publish individual records through editorial approval.
3. Recheck the source review matrix before enabling collection. Current feed errors include RBI, OGD and BLS.
4. Provide Razorpay test key, separate webhook secret and matching test plan IDs only through Railway secrets on restricted staging to exercise hosted checkout. Keep public beta off.
5. Android 0.4.1 passed emulator testing. No data import or Play release is made.

Additional recurring infrastructure cost target remains ₹0.

## Owner-approved candidate batch · 13 December 2026
- Filtered Gemini data to current public source permissions. Batch: 6 Fed news items and 11 Fed/BLS calendar events (2 Fed, 9 BLS). Preserves original URLs and verification timestamps, converting event display times to IST.
- Offline schema check passed: 17 records, 0 conflicts. Live API duplicate check found 0 title/date matches.
- No import occurred. The admin import RPC requires a signed-in MFA administrator session, which was unavailable. The MFA gate remains enforced.
- Excluded 13 RBI news and 3 RBI events due public display and deep-link restrictions; 13 PIB news and 2 PIB events pending source authority; all 23 IPOs and 47 filings marked restricted. No TradingView widget enabled.
- Next: MFA administrator dry-run, import as private drafts, editorially approve publication, and verify public counts.

## Editorial import validator repair · 13 December 2026
- Aligned news category syntax across the frontend and database. Categories such as `federal_reserve` now pass both validators; invalid values report the record number and field.
- Deployed two backward-compatible Supabase function updates: field-specific import errors and explicit enforcement of the existing Fed news scope and each source's `ai_allowed` permission. Fed schedule events remain eligible under the approved scope. MFA and authenticated-only RPC grants remain in place.
- Added frontend and PostgreSQL regression coverage. `node --test scripts/editorial-import.test.mjs`, `npm run typecheck`, targeted ESLint and `npm run test:db` pass.
- No content was imported or published. Fed news summaries remain blocked by the current source permission note; use only the current authorized review process or obtain a documented scope update.

## IPO subscription tracker · 13 December 2026
- Added an additive snapshot schema for sHNI, bHNI, shareholder reservations, offered/bid shares, application counts and confirmed final figures. Existing MFA admin-write policies remain intact; public subscription RLS and release flag remain disabled.
- Added the manual snapshot editor workflow, public dashboard with board/status filters, category and historical snapshot tables, IST timestamps, original-source links, delayed status after five minutes, and IPO-detail subscription bars/history. Added homepage and IPO-centre entry points and `/api/v1/ipo-subscriptions` for the existing app/backend integration.
- Demo/reference subscription values are no longer returned by the subscription reader. Missing or unauthorized data stays unavailable; no provider scraping or auto-refresh was enabled.
- `ipos.markets` exposes API documentation, but its commercial redistribution license remains unconfirmed. NSE/BSE automated/public data rights are not cleared. Public figures and 5-minute collection stay blocked pending written provider rights.
- Applied migration `ipo_subscription_tracker` to the existing Supabase project. Test database confirms schema fields while the public release gate and RLS stay closed.
- Checks: typecheck, ESLint, PostgreSQL policy/schema tests, and production Next build passed. No recurring cost added.
- Deployed to the existing Railway `staging/web` service at commit `f08d185`; deployment `0f2f6d50-c2c0-4345-8dc2-160a4a2f090e` reached `SUCCESS`. Health, homepage, `/ipo-subscriptions`, and `/api/v1/ipo-subscriptions` returned HTTP 200. Live HTML contains the tracker and mobile-scroll table; API correctly reports `permission_pending` with zero public records.
- Admin entry is available at `/admin/content/subscriptions` using the existing MFA-protected admin workflow. Create/choose a source record first and keep it pending unless its specific reuse permission is documented. The native Android client currently opens the site; it sees this dashboard, while the JSON route is ready for a future native view after the rights gate opens.

## ipos.markets integration · 13 December 2026

- Implemented the preferred catalog and subscriptions adapter, including verified stage/date mapping, fixed endpoints, bounded batches, timeouts, Retry-After, durable retry fencing, idempotent snapshots and no overwrite of editorial IPOs.
- Added scoped source permissions, listed filter, exact subscription trend charts, delayed and lower-bound labels, homepage leaders and additive mobile fields. Android branch `4690a67` adds the snapshot reader and original-source links.
- The provider documents MIT-licensed curation and attribution. Its upstream redistribution, automation, retention and app scope remains unconfirmed. Source stays pending; no new provider records or schedules are activated. See MARKET_DATA_COMPLIANCE.md.
- Deployed web commit `56d60ae` on the existing Railway service and applied `ipos_markets_provider` to the existing Supabase project. Live API and desktop/Pixel 7 checks passed. It serves 9 existing IPOs and zero provider records, rejects anonymous scheduler calls, and keeps the provider switch off.
- Build, lint, type checks, 67 web/shared unit tests, 7 scheduler/import tests, six PostgreSQL suites in PGlite, and a local mobile chart fixture passed. Android compiled locally and passed 7 unit tests; GitHub's build and lint checks passed.
