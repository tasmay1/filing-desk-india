# Website checklist

## 27 December 2026 · Load only the charts near the screen (Claude)

- [x] The owner reported slow charts. On the live site `/` started 5 TradingView frames and `/markets` 3 at once (about 220–290 requests). Native `loading="lazy"` did not hold them back because Chrome starts lazy iframes 1250–2500 px early. `revealFramesScript` now gives a frame its `src` only when it comes within 300 px of the viewport (`frameMargin`, IntersectionObserver), and keeps the earlier rule that frames in hidden streaming containers never load. Without IntersectionObserver it loads at once, as before.
- Measured on the live pages with the new script swapped in (Chromium, mobile viewport, throttled to ~10 Mbit/s): on `/` only the ticker frame starts at first (was all 5); on `/markets` the interactive chart waits until it is scrolled to. In a run with only the top frames allowed, the top chart on `/markets` rendered in ~2.1 s instead of ~3.5 s; with the 300 px lookahead the gain is smaller (one run: 3.1 s → 2.8 s). Charts further down now start loading when the reader reaches them, so they can show an empty box for a moment while scrolling fast.
- Verified locally: lint, typecheck, 84 web unit tests (3 new, one fails on the old script), production build.

## 12 December 2026 · Research and installable beta

- [x] Twelve calculators, cited research, filing categories, breaking and issuer filters, page references, personal briefing preferences, feedback drafts and static-only PWA storage.
- [x] BLS schedule entries, date-only meetings and automatic milestones from verified IPOs. Separate Board-only draft adapter.
- [ ] Complete the [release checklist](PRODUCTION_CHECKLIST.md), verify sender and authentication flows, obtain Indian source and widget rights, and test the optional Android package. [Delivery details](SPRINT.md).


## 16 December 2026 · Simpler IPO table (Claude)
- IPO Tracker now opens on Open / Upcoming / Closed / All tabs with counts, a company search that looks across every tab, and one compact table: price band, lot, minimum investment, issue size in crore, dates and listing date. Closed covers closed, allotment, listing-soon and listed issues.
- Not added: subscription column (no verified subscription figures are stored yet), grey market premium and listing gains (SEBI's November 2026 GMP advisory; no licensed listing prices).

## 16 December 2026 · Public registration switch (Claude)
- Migration 20261216140000 adds the `public_registration` feature flag (shipped off; owner turned it on 16 Dec after SMTP and Turnstile were verified). The invitation-only guard stays installed and steps aside only while the flag is on, so sign-ups open or close instantly. Self-registered accounts get no role; metadata cannot grant one.
- New `supabase/tests/registration.sql` covers closed, opened and re-closed states, visitor attempts to flip the flag and self-granted roles. Production preflight warns (does not fail) when REGISTRATION_ENABLED and the flag disagree.
- Opened 16 Dec 2026: Resend SMTP, new Turnstile widget for filingdeskindia.net, flag on, REGISTRATION_ENABLED=true. This follow-up adds the test runner entry, preflight warning and docs that were left out of PR #23.

## 15 December 2026 · Non-commercial production (Claude)

- [x] Owner chose to index the site. Free attributed TradingView widgets and the scoped official-source collectors (Fed board RSS, BLS calendar, India RSS) were allowed only in beta. They now also run in production while `MONETIZATION_ENABLED` is not `true` (`nonCommercialStage`). Payments run only in the staging sandbox and there are no ad slots, so production stays non-commercial. Production collection stays summary-free, like beta.
- Verified: lint, types, 64 web + 16 shared unit tests, build, `test:production`.
- [x] `scripts/preflight.mjs` (Railway start check) applies the same non-commercial rule to the scoped feeds and admin AI. The first production switch crashed at this check and was rolled back to beta within minutes.

## 15 December 2026 · Search readiness (Claude)

- [x] `/news-sitemap.xml`: Google News sitemap of articles published in the last 48 hours, listed in `robots.txt`. Like `/sitemap.xml` it stays empty until `canIndex()` passes.
- [x] `.github/workflows/uptime.yml` checks `/api/health`, the home page and `/api/v1/desk` every 15 minutes; a failed run notifies the repository owner.
- [x] Agent-published articles get readable addresses (headline words plus 8 hex characters). Existing slugs are unchanged.
- Verified: lint, types, 62 web + 16 shared unit tests, build, all SQL suites including agent, agent_ipo and agent_ipo_details on local PostgreSQL 16.

## 15 December 2026 · Scheduled agent IPO detail fill (Claude)

- [x] Owner request: fill the empty IPO page sections (seen on Govindah Nutrition). Added `filing_private.agent_ipo_details` (owner-role only). It fills only empty registrar, allotment link, lead managers, promoters, financials, strengths and risks on IPOs from any source, never overwrites, and reports conflicts. Strengths and risks are accepted only from SEBI offer documents. Each filled field is credited in the new `ipos.detail_sources` column and on the IPO page. It is gated by `agent_ipo_updates` and logged as `agent_ipo_details`. New `supabase/tests/agent_ipo_details.sql`. Stacked on the `agent_ipo_upsert` change.
- [x] Applied to hosted Supabase with owner approval on 15 December 2026 (migrations `agent_ipo_updates` and `agent_ipo_details`, before merge). Anon, authenticated and service_role cannot execute either function. `agent_ipo_updates` turned on.
- [x] First fill from The IPO List: registrar, allotment link and ₹ crore financials for Govindah Nutrition, Mehta Hitech Industries, Lalbaba Engineering, Social Worth Technologies, Veritas Finance and InCred Holdings. The pages name no lead managers or promoters, so those stay empty. Dasra Healthcare and Oravel Stays were skipped: their pages name no registrar and give financials without units.
- [ ] Owner: add `ipo_details` records to the scheduled agent's prompt. For strengths and risks, enable AI use (with reference) on the `issues` source. Merge #12 and this PR so the page shows the source credit line.
- [ ] Owner: subscription history needs the ipos.markets rights confirmed and switched on ([steps](EDITORIAL_IMPORT.md#subscription-history-iposmarkets--owner-steps)). Open gap: that sync skips IPOs that already exist from SEBI, so they need a linking change before they show subscription history.

## 15 December 2026 · Scheduled agent IPO details (Claude)

- [x] Owner request: let the hourly agent keep IPO pages current. Added `filing_private.agent_ipo_upsert` (owner-role only), the `agent_ipo_updates` flag (default off) and an `agent_ipo` batch action. It inserts new IPOs, and it updates only IPOs created by the same source, field by field. Statuses are derived from the dates and refreshed each run. Bad records are rejected one at a time. New `supabase/tests/agent_ipo.sql`.
- [ ] Owner: apply the migration, then turn on `agent_ipo_updates`. The 10 IPOs from the pending SEBI `issues` source stay hidden until that source is approved and they are verified; the agent does not modify them.

## 15 December 2026 · Beta AI preflight fix (Claude)

- [x] The Railway start command runs `scripts/preflight.mjs`, which still rejected `AI_ENABLED=true` in beta. Enabling it after PR #6 stopped the app from starting, and the site returned 502 for about two minutes. AI_ENABLED was set back to false, and the site then returned 200.
- [x] Preflight now matches `deploymentReady()`: beta AI needs `GEMINI_FREE_PROJECT_CONFIRMED=true` and a `GEMINI_API_KEY`. New `scripts/preflight.test.mjs`.
- Verified locally: lint, both type checks, unit tests, 10 scheduler/script tests and the secrets scan. Owner: merge, then set AI_ENABLED=true again.

## 15 December 2026 · Gemini extraction assistant (Claude)

- [x] Shared Gemini client (`apps/web/lib/gemini.ts`); the news summary path in `newsroom.ts` now uses it with unchanged gates (AI_ENABLED, GEMINI_FREE_PROJECT_CONFIRMED, server-only GEMINI_API_KEY, model allowlist).
- [x] `/admin/assist`: an MFA administrator pastes text from a filing or IPO offer document. Gemini proposes editor fields. Every value must match a verbatim excerpt (`lib/extract.ts`); dates, amounts and units are checked, and advice wording and unsupported numbers are rejected. Output only prefills the existing editor: no automatic save, no verification time, no publication. Likely duplicates are flagged, never merged.
- [x] Migration `20261215120000_ai_extraction_quota.sql`: `ai_extractions` audit table plus `reserve_extraction`/`finish_extraction`. Requires an MFA admin, the operations AI switch and a source with `ai_allowed` and an `ai_reference`. Shares the 50-a-day and monthly ceilings with news drafts and stores only a SHA-256 of the pasted text.
- [x] Beta can run AI_ENABLED=true for the assistant only with GEMINI_FREE_PROJECT_CONFIRMED=true. Scoped beta collection no longer pauses when AI is on and still never sends feed items to Gemini.
- [x] Offline dry run: `npm run ai:dry-run -- --kind filing --text <file> --response <file>`. Unit tests use mocked responses.
- [ ] Blocked: BSE/NSE announcements need an exchange data licence. The NSE archive RSS was unreachable from this machine. No automated filing source is permitted, so filings and RHPs come only from administrator-pasted text.
- [x] Migration applied to hosted Supabase with owner approval on 15 December 2026 IST (recorded version `20261214201636`, name `ai_extraction_quota`). Live `reserve_draft` matched the repository before replacement. RLS and grants were checked afterwards: anon has no access, authenticated can call only the extraction RPCs, and `reserve_draft` remains service-role only.
- [ ] Owner: set the Railway variables, approve a source for AI use, and record the ipos.markets permission before enabling its flags.
- Verified locally: lint, both type checks, 60 web + 16 shared unit tests, 9 scheduler/script tests, secrets scan, production build and `test:production`. Not run: `test:db` (no local PostgreSQL), `test:beta` (needs hosted Supabase settings) and Playwright.

## 14 December 2026 · CI repair (Claude)

- [x] Fixed the `react-hooks/set-state-in-effect` lint error in `apps/web/components/market-embed.tsx` that had failed the "Website checks" workflow at the lint step since e418a8a, skipping all later CI steps. The page nonce and theme are now read with `useSyncExternalStore`; behaviour is unchanged apart from the theme now updating even before a widget is opened.
- Verified locally: lint, both type checks, 53 web + 16 shared unit tests, 7 scheduler tests, secrets scan, `npm audit`, production build, `test:production` and 28 Playwright tests. A beta-mode production build with free embeds confirmed auto-load, live light/dark switching and close/reopen with no page errors. The `test:db` and `test:backup` steps were replayed on a disposable local PostgreSQL 16.15 cluster (Docker Hub was unreachable, so not the PostgreSQL 17 image): 17 migrations and access, controls, billing, import, subscriptions and ipos_markets SQL tests passed; encrypted archive, tamper rejection and restore with rechecks passed. `test:integration` (GoTrue and PostgREST images) was not run. GitHub CI has not run on this change.

## 15 December 2026 · Faster TradingView widget loading (Claude)

- [x] On the live beta the widget frames started about 0.8 s after page load: `MarketEmbed` read `location` and rendered the frame only after hydration, and the first frame also paid DNS and TLS setup to `www.tradingview-widget.com`. In free beta mode, `TradingPanel` now passes the request host to `MarketEmbed`, so the frame URL is identical on server and client and the frame ships in the server HTML. The root layout adds `<link rel="preconnect">` to the widget host when free embeds are enabled. Gated (click-to-load) widgets are unchanged. The layout's inline theme script also stores the resolved theme in a first-party `desk-dark` cookie (path `/`, one year, `SameSite=Lax`). The server reads it so dark-mode visitors get dark frames without a reload after hydration. Only a visitor's first request, before the cookie exists, can still reload once.
- Verified locally: lint, types, 53 web + 16 shared unit tests, production build, and a beta-mode build. Home serves 5 frames and /markets serves 3 in the HTML, with one preconnect in `<head>`, no hydration errors, and frame URLs unchanged after hydration. Frames start right after the load event (previously about 0.8 s later on live). Frames carry their URL in `data-tv-src`. An early inline script (`revealFramesScript` in `lib/widgets.ts`) sets `src` only once a frame is outside a `[hidden]` container. React streams Suspense content into a hidden container and then moves it into place, which made every frame load twice on the live beta. Each frame now loads once (verified locally in beta mode, including theme switch and close/reopen). Widgets need JavaScript, as before.

## 15 December 2026 · Scheduled agent intake (Claude)

- [x] Owner request: hourly AI-drafted news without manual imports. Added `filing_private.agent_import` (owner-role only, same checks as the admin import, per-record errors, `agent_import` audit rows), the `agent_auto_publish` flag (default off) and a public "AI-drafted, no editor review" label on agent-published articles. The publication trigger still blocks every other non-MFA publication path.
- Verified: lint, types, 60 web + 16 shared unit tests, all SQL suites including the new `supabase/tests/agent.sql` on local PostgreSQL 16, backup restore check.
- [ ] Owner: approve applying the migration, enabling AI use (with reference) for `pib`, `rbi_notices` and `the_ipo_list`, and turning on `agent_auto_publish`.

## 15 December 2026 · Blank TradingView widgets (Claude)

- [x] Live beta showed empty TradingView frames. The old loader ran TradingView's embed script inside a sandboxed `srcdoc` frame without `allow-same-origin`; the widget frame it created inherited an opaque origin and an `about:srcdoc` page address. `MarketEmbed` now loads `https://www.tradingview-widget.com/embed-widget/<name>/` directly (the URL TradingView's own script builds), with the site hostname and page URI in the settings and a visible attribution link. `allow-same-origin` now applies only to TradingView's own cross-origin page.
- Verified locally: lint, types, 53 web + 16 shared unit tests, production build, `test:production`, Playwright suite, and a beta-mode build (frame URL, theme switch, close/reopen, no overflow or page errors). TradingView hosts are unreachable from the agent workspace, so actual widget rendering must be confirmed on the deployed beta.

## Implemented in the restored revision

- [x] Next.js, TypeScript and Tailwind monorepo with shared contracts and calculator logic.
- [x] Approved editorial homepage with responsive layouts, search, light/dark modes and explicit demo boundaries.
- [x] Database-backed public news, IPOs, filings, economic calendar and market overview.
- [x] Article detail pages, original source links, context, important numbers, sponsorship and correction displays.
- [x] IPO details, document links, risk/strength fields, financial fields and subscription observation tables and charts.
- [x] Calendar month/week/day, filters, linked dates, Google Calendar links and ICS reminder exports.
- [x] Twelve financial calculators with assumptions and validation.
- [x] Supabase account flows, saved stories, company watchlists, tracked IPOs, preferences and self-deletion.
- [x] Protected publishing forms, draft/review/publish/retract states, revisions, permissions and audit history.
- [x] Operator contact settings, proposed Pro prices, monthly budget and expense recording.
- [x] Editable social captions and scripts from published coverage, with manual copying.
- [x] Protected collection endpoint, job leases, unique imports, bounded requests and exponential retries.
- [x] Independent scheduled worker adapter with cron disabled until configuration.
- [x] Metadata, source-safe JSON-LD, sitemap, robots and policy drafts.
- [x] Environment template, database migration, SQL tests, unit tests, browser checks and CI.

## Still pending configuration or further implementation

- [ ] Hosted Supabase project, verified email delivery and Google OAuth.
- [ ] Independently reviewed financial data rights and tested live feed adapters.
- [ ] Licensed real-time history, full provider pagination and licensed exports.
- [ ] Hosted email confirmation, Google sign-in and independent security review.
- [ ] Push notification delivery, AI summarization with provider budgets, analytics and automated backup recovery.
- [ ] Payment verification, subscription entitlements/restoration, AdSense, AdMob and revenue reconciliation.
- [ ] Expo Android application, device testing and Play Store preparation.
- [ ] Owner-reviewed production policies, publisher identity, contact details and legal requirements.
- [ ] Production hosting, domain and approved launch.

## Recovery and verification

On 12 December 2026 the execution environment became available again with the old project directory absent. GitHub contained its initialization README. This revision was rebuilt from the saved brief and approved visual direction.

No live provider, payment, external deployment or hosted authentication is claimed as verified.

## Verified results · 12 December 2026

- Lint and TypeScript checks passed.
- All 11 unit tests passed.
- All 14 Playwright browser tests passed across desktop and Pixel 7 viewports, covering search, themes, navigation, research pages, browser saves, calendar exports, calculator validation, filters and unconfigured account/scheduler behavior.
- The migration and SQL access suite passed on real PostgreSQL 17 with Supabase authentication/role contract stubs. Tests cover publication visibility, immediate source revocation, personal-row isolation, administrator role protection, editor permissions, correction revisions, self-deletion and the GMP release gate.
- The production build passed with FILING_DESK_DEMO=true. Ten public/account/admin routes returned expected content without sample financial records. Fictional article and IPO slugs and the development source-download route returned 404. The API stayed empty and uncached without configuration, and the unconfigured auth callback returned 503.
- The homepage was checked at 320, 390, 820 and 1440 pixels with no horizontal page overflow or page errors.
- Source files are saved in the workspace. The local source archive includes the full project, migration, tests and documentation and excludes credentials, dependencies and build output.
- Hosted Supabase, Google OAuth, licensed feeds and external integrations remain unverified. Database contract tests do not exercise a live GoTrue service.


## Editorial redesign and connected research tools

- [x] Updated identity, self-hosted editorial typography, original illustrations, dark palette, manual featured-story navigation, search across sections and persistent mobile navigation.
- [x] Market sparklines and a linked chart with keyboard inspection, observed highs and lows, time ranges, source and frequency. No enabled external provider.
- [x] Responsive IPO rows, comparison of up to three offers, readable financial history and prefilled one-lot estimates.
- [x] Filing pages, original document links where available, symbol follow controls and recent company disclosures on the watchlist.
- [x] Personal news filters from account or browser interests, direct story saves and linked event details with mobile agenda and labelled demo exports.
- [x] Editor source selector, review queue, article status filters, scheduled feed status and an observation editor with a public verification gate.
- [x] Breadcrumb schema and sitemap entries for published filing pages.
- [x] Isolated local browser checks against Supabase Auth, PostgreSQL 17 and PostgREST. Tests use automatic confirmation and do not send mail.

### Verification of the redesign

- 14 unit tests and 24 browser tests passed across desktop Chromium and Pixel 7 emulation.
- Tested 15 page types at 320, 390, 768, 820, 1024, 1050, 1280 and 1440 pixels. No page-level horizontal overflow or uncaught page errors in the 120 checks. Wide comparison tables and the ticker can scroll within their own containers.
- Real local GoTrue sessions, PostgREST, database migration and SQL policy tests passed. The integration run covered profile creation, sign-out and sign-in, ordinary reader restrictions, personal preferences, saved records, the admin review dashboard, publication, quote display, source withdrawal and account deletion.
- ESLint, both TypeScript workspaces and the optimized Next.js build passed. Production isolation covered 12 pages, three fictional detail paths, the private development archive route, public API and collection endpoint.
- The local demo can be started with `npm run demo` after dependency installation.

## Phase 2 release candidate · 12 December 2026

The current status is tracked in [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md). This supersedes the earlier restoration notes. The project now has a hosted Supabase database, mandatory admin MFA, a recovery flow, an authenticated staging mode, CI and manual deployment configuration, a deployed 15-minute Worker with imports paused, RSS and Atom adapters, an optional quota-limited Gemini drafting workflow, operations controls, multi-lot IPO calculations and staging-only Razorpay integration. Production content, live delivery services, billing and a public release still require their respective verification and authorization.


### Hosted staging verification

- [x] Connected the private repository to Railway, deployed the approved design to [password-protected staging](https://web-staging-0695b24d.up.railway.app), and verified desktop and mobile access with hosted Supabase data.
- [x] Verified Cloudflare trigger configuration and secret binding, external scheduler rejection without authorization and a paused response with valid authorization.
- [x] Extended the deployment probe to check the data service, private route protection, HTTPS, content security policy, robots and sitemap. Production additionally requires real reviewed article and IPO pages in the sitemap.
- [ ] Complete owner sign-in, verified sender delivery, source approvals, live job verification, approved content, publisher information and operational sign-off. Public launch is pending.

## Public beta · 12 December 2026

- [x] Password-free browsing on the existing Railway host, subtle badge, empty sitemap, noindex and anonymous deployment probes.
- [x] Public signup blocked at the app and database. Existing user access and MFA controls remain in place.
- [x] Tested the local production bundle against hosted Supabase. See [operator checks](PUBLIC_BETA.md) and [release checklist](PRODUCTION_CHECKLIST.md).
- [ ] Sender verification, publisher and grievance information, approved content, source rights and operational review remain open for full production.

## 13 December 2026 · India coverage

See [TASKS.md](TASKS.md) for current counts, release evidence and blockers. Private India discovery, editorial records, mobile delivery changes and encrypted restore testing are implemented. [Deferred features](FUTURE_FEATURES.md) remain outside the beta.

## Public identity and market coverage

Filing Desk India branding is independent of the internal release environment. Company pages resolve from approved records only. TradingView panels remain off publicly pending commercial terms, instrument and timing verification. See [release status](TASKS.md) and the [symbol inventory](SOURCE_PERMISSIONS.md).

- Added a scrollable homepage market watch, grouped references, and direct links to TradingView screening, movers and sectors. Recognized company pages link to their exact exchange listing.
- Protected embeds include the homepage ticker and overview, market chart, heatmap and screener, and company chart, symbol overview and financials. Public activation requires documented commercial display rights and coverage and timing verification. The technical ratings widget remains blocked by the recommendations gate.

- 13 Dec 2026 · Verified IPO schedule projection and tentative holds. See MASTER_PROGRESS.md for rollout and pending integration.
- Restricted test billing and payment monitoring. Real activation and tax documentation are blocked as described in BILLING_REVIEW.md.
- MFA-only dry run and private batch import, rollback and feed health readout added. No incoming financial research PR at release time.

## Preferred IPO data provider

- Added the ipos.markets catalog and subscription adapter, separate scheduler route, and permission-gated Supabase storage. The dashboard keeps exact totals and lower bounds distinct. IPO pages chart authorized snapshots and the native Android branch consumes the same desk API.
- Live collection, storage and publication require documented scope for the upstream financial data. See [market data compliance](MARKET_DATA_COMPLIANCE.md).

## Search visibility · 23 December 2026
- One URL per company (`/companies/harit-industries`). Legal-name, symbol and `%20` links redirect permanently. Semicolon-joined tags are split. Companies with fewer than two stories or filings are noindex and left out of the sitemap.
- Twelve calculator pages under `/calculators/<slug>` with formula, worked example and notes. `?tool=` links still work and point search engines to these pages.
- IPO titles, descriptions and common questions are built only from published fields. IPO and news pages link to each other.
- `/sitemap.xml` lists every published story, not the latest 250, and fails instead of returning a short list when the database is unavailable.
- IPO pages leave out fields and sections with no published data instead of printing "Unavailable" for each one.
- Open: Google Search Console ownership and sitemap submission, `www` DNS record, hosting region close to India.

## Automatic editorial banners
- Category-based local SVG selection for news cards, article covers and featured stories; existing articles use the same resolver as future automated articles. No database migration or AI image generation needed. Existing raster social metadata retained for compatibility.
- Verification: unit tests added; full lint, typecheck, build and browser checks pending CI. Production deployment not verified.

## Company pages · 26 December 2026
- Each `/companies/<name>` page now has News, Quarterly results, Annual reports, Filings, Investor relations and IPO sections with jump links. Published filings are sorted into the matching section by category.
- `apps/web/lib/company-profiles.ts` holds 22 large listed companies with links to their official investor pages. Links only; no report or figure is copied. Symbols and short names (SBI, HDFCBANK) lead to the one page. Add a company by adding an entry with links you have opened.
- `/companies` has a search box. The page no longer shows an invented symbol when no exchange symbol is on record.
- Profile pages with fewer than two stories or filings stay noindex and out of the sitemap, as before.
- Every company registered as listed (about 4,180, GLEIF register, CC0) has a page and appears in the A–Z directory at `/companies?letter=A`. Rebuild the list with `scripts/build-listed-companies.py`. These pages stay noindex until two stories or filings exist; thousands of near-empty pages would hurt the whole site in search.
- OYO, OYO (PRISM) and Oravel Stays share one page, as do MTNL and Mahanagar Telephone Nigam.
- Open: automatic exchange filings (NSE, BSE) need a licensed feed. The desk loads the latest 250 stories and filings, so company history beyond that needs a per-company query. TCS, Infosys, Hindustan Unilever, SBI and SEC pages refuse automated checks; open those links by hand once.

## Report lists · 26 December 2026
- 13 company pages list 318 individual reports: annual reports by year, and results, presentations, transcripts and press releases by quarter. Data is in `apps/web/lib/company-reports.json`. Each link opens the PDF on the company's own site.
- Files are not hosted here. Issuer terms restrict republication (see SOURCE_PERMISSIONS.md); hosting a company's reports needs its written permission.
- Not listed individually: ICICI Bank, Hero MotoCorp, L&T and Maruti (the pages load reports by script) and TCS, Infosys, SBI, Hindustan Unilever and Dr. Reddy's (automated visits refused). Their pages keep the link to the full report page.
- The lists are a snapshot. Add new quarters after results are published.

## Key numbers, About and similar companies · 26 December 2026
- HDFC Bank, ICICI Bank and Dr. Reddy's show eight quarters of key figures, a profit trend and an AI-drafted summary of the latest results. Figures come from Form 6-K filings on SEC EDGAR (approved source) and live in `apps/web/lib/company-figures.json`, each linked to its filing. Quarters appearing in more than one filing were compared and agree.
- All 22 profiled companies have an original About line and similar-company links.
- Profile pages that list individual reports or figures can now be indexed and are in the sitemap (15 pages). Other company pages still need two published records.
- Figures and summaries are a snapshot. Update both after each results filing; a unit test fails if the summary and table disagree. Do not extend to companies whose terms bar reuse without written permission.

## Company history and weekly report check · 26 December 2026
- Company pages, the directory and the sitemap now read company tags from every published story and filing, not the latest 250, then load the matching records (newest 100 of each per company). IPO records still load the latest 250.
- `scripts/company-reports.py` finds new reports for the 13 companies with report lists. It only adds links that return a PDF. `--write` updates the data file.
- A weekly scheduled task runs it, checks SEC EDGAR for new HDFC Bank, ICICI Bank and Dr. Reddy's results, and opens a pull request for the owner. It never merges or deploys.
