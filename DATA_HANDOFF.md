# Filing Desk India — Financial Data Handover (`gemini/financial-data`)

- **Prepared By:** Gemini Financial Data Research & Content Preparation Agent
- **Handover Date:** `2026-12-13T11:10:00Z` (`2026-12-13 16:40 IST`)
- **Branch:** `gemini/financial-data` (based on `origin/main` at `34cc27d`)
- **Target Consumer:** OpenAI Codex (Database Integration, Source Approval Workflow, Automated Ingestion & Production Deployment)

---

## 1. Dataset Summary & Record Counts

| Deliverable File | Target Supabase Table | Total Verified Records | `publication_ready` | `unresolved_permissions` |
| --- | --- | ---: | ---: | ---: |
| `data/import/ipos.json` | `public.ipos` | 23 | 0 | 23 |
| `data/import/filings.json` | `public.filings` | 47 | 0 | 47 |
| `data/import/news.json` | `public.articles` | 46 | 32 | 14 |
| `data/import/economic-calendar.json` | `public.calendar_events` | 41 | 16 | 25 |
| **Combined Content Totals** | **4 content tables** | **157** | **48** | **109** |

### Source Registry (`data/import/source-registry.json` -> `public.sources`)

- **Total Documented Sources:** `19`
- **Approved (`authorization_status = 'approved'`):** `5` (`pib`, `rbi`, `fed`, `bls_schedule`, `ogd`)
- **Pending Verification (`authorization_status = 'pending'`):** `12` (`sebi`, `bse`, `nse`, `mospi`, `finance`, `issues`, `ecb`, `boe`, `boj`, `tcs`, `ril`, `theipolist`)
- **Denied (`authorization_status = 'denied'`):** `2` (`infosys`, `tradingview`)

> **Important RLS Separation:** Every content file isolates cleared `publication_ready` items from `unresolved_permissions` items in top-level arrays (`{ metadata, publication_ready, unresolved_permissions }`). Codex MUST ONLY promote or import `publication_ready` records into live public tables (`status = 'published'` / `source_allowed(source_id) = true`) until the corresponding `public.sources.authorization_status` is updated to `'approved'` after legal/written confirmation.

---

## 2. Source Permissions & Compliance Summary

1. **Cleared Now (`₹0` / Public Attribution):**
   - **English PIB (`pib`)**: Government of India copyright policy permits free accurate reproduction with acknowledgement (`PRID` + `pib.gov.in` URL). *Tech caveat:* `https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3` returned Hindi content on Dec 13, 2026; automated ingestion should fetch `allRel.aspx?reg=3&lang=1` or explicit `PressReleasePage.aspx?PRID=...` HTML pages.
   - **RBI (`rbi`)**: Permits unchanged factual reproduction with RBI attribution and zero implied endorsement.
   - **Federal Reserve Board (`fed`)**: Public domain US Board releases (`press_all.xml`, `press_monetary.xml`) with Board attribution.
   - **US BLS Schedule (`bls_schedule`)**: Release schedule timestamps are public domain. *Tech caveat:* `bls.gov/schedule/news_release/bls.ics` returned `HTTP 403` to generic Python bot headers; supply compliant browser-class `User-Agent` headers or use a free BLS Public Data API registration key.
   - **OGD India (`ogd`)**: Government Open Data License – India (`GODL`) permits commercial reuse with provider/dataset/license citation.
2. **Restricted / Pending Permission (Held under `unresolved_permissions`):**
   - **SEBI (`sebi`)**: Direct outward links are permitted, while full text/data reproduction requires written email consent per SEBI copyright policy. All 23 IPO entries (`sebi.gov.in/filings/...`), 4 SEBI circular articles, 6 SEBI recovery/final orders, and SEBI IPO calendar milestones remain in `unresolved_permissions`.
   - **BSE (`bse`) & NSE (`nse`)**: `api.bseindia.com` and `nseindia.com/api/...` enforce strict anti-bot (`HTTP 403`) protection and exchange terms require commercial data/announcement distribution agreements. All 41 exchange disclosures and market/corporate calendar events remain in `unresolved_permissions`. Notice `bseindia.com/data/xml/notices.xml`, `bseindia.com/xml-data/corpfiling/AttachLive/*.pdf`, `nsearchives.nseindia.com/corporate/*.pdf`, and NSE RSS XML endpoints are individually documented in `source-registry.json`.
   - **MoSPI (`mospi`) & Finance (`finance`)**: Seeded in `20261212065704_source_review.sql`; kept pending in this handover until Codex verifies `authorization_status = 'approved'` in SQL, or ingests matching PIB MoSPI/Finance PRIDs directly.
   - **Corporate IR (`infosys`, `tcs`, `ril`) & TradingView (`tradingview`)**: Restricted/disabled on public routes per `SOURCE_PERMISSIONS.md`.

---

## 3. Known Data Limitations

- **IPO Price Bands & Financial Granularity:** `Carlsberg India Limited`, `Hotel Polo Towers Limited`, and `NDR InvIT Trust` (all opening Dec 17–18, 2026) have `price_low: null`, `price_high: null`, `lot_size: null`, and `minimum_application_rupees: null` because RHP price bands were not yet notified as of `2026-12-13`. Allotment and listing dates for `open`/`upcoming` IPOs carry explicit `dates_confirmation` flags (`confirmed` vs `tentative`). Unverified historical revenue years (e.g., `fy24_revenue_cr`) are `null` rather than interpolated.
- **Filings Coverage:** `47` material disclosures collected across all 11 requested corporate action types plus SEBI enforcement orders (targeting quality and exact resolved HTTP 200 PDF/HTML links over padding to 100). NSE/BSE API endpoints blocked direct unauthenticated JSON scraping (`HTTP 403`), so disclosures come from verified `AttachLive` / `nsearchives` / RSS items.
- **News Coverage:** `46` original articles covering all 12 categories, checked for slug non-duplication against `apps/web/lib/demo.ts`. No paid news wires or third-party copyrighted articles were copied.
- **Economic Calendar Consensus Estimates:** Following strict zero-fabrication rules, `consensus_value` is `null` across all 41 events; `previous_value` is populated only where directly observed in official PIB, RBI, or Fed releases.

---

## 4. Schema Mapping & Deduplication Rules

### Field Mapping to Existing Supabase Tables

1. **`ipos.json` -> `public.ipos`**
   - Maps `company_name`, `slug`, `industry`, `description`, `segment`, `status`, `exchange`, `open_date`, `close_date`, `allotment_date`, `listing_date`, `price_low`, `price_high`, `lot_size`, `minimum_lots`, `minimum_application_rupees`, `issue_size_rupees`, `fresh_issue_rupees`, `offer_for_sale_rupees`, `promoters`, `lead_managers`, `registrar`, `purpose`, `rhp_url`, `drhp_url`, `official_allotment_url`, `financials`, `strengths`, `risks`, `document_references`, `source_url`, `verified_at`, `dedupe_key`.
   - Resolve `source_key` -> `source_id` via `SELECT id FROM public.sources WHERE key = record.source_key`.
   - Extra metadata fields (`dates_confirmation`, `offer_notes`, `permission_status`, `permission_notes`) are advisory JSON fields for import filtering and UI badging and should be stripped or stored in metadata by the importer.
2. **`filings.json` -> `public.filings`**
   - Maps `company_name`, `symbol`, `sector`, `category`, `title`, `summary`, `document_url`, `document_references`, `dedupe_key`, `announced_at`, `verified_at`, resolving `source_key` -> `source_id`.
3. **`news.json` -> `public.articles`**
   - Maps `headline`, `slug`, `summary`, `what_happened`, `why_it_matters`, `category`, `companies`, `sectors`, `important_numbers`, `source_url`, `source_day`, `source_published_at`, `published_at`, `verified_at`, `dedupe_key`, `status`, `is_breaking`, resolving `source_key` -> `source_id`.
   - Default `status` is `"draft"`; promote to `"published"` only for `publication_ready` records after editor verification.
4. **`economic-calendar.json` -> `public.calendar_events`**
   - Maps `title`, `category`, `region`, `importance`, `all_day`, `starts_at`, `ends_at`, `previous_value`, `consensus_value`, `actual_value`, `source_url`, `source_event_key`, `verified_at`, resolving `source_key` -> `source_id`.
   - Advisory fields `country`, `display_timezone`, `confirmation_status` are included for frontend/Android timezone & tentative-badge display.

### Deduplication Rules

- **`ipos.json`:** `dedupe_key = "ipo:dec-2026:<slug>"` (plus unique `slug`). Upsert `ON CONFLICT (slug) DO UPDATE`.
- **`filings.json`:** `dedupe_key = "filing:<exchange>:<symbol_or_code>:<type>:<id>"`. Upsert `ON CONFLICT (dedupe_key) DO NOTHING` (unique constraint already in `20261212064533_website.sql`).
- **`news.json`:** `dedupe_key = "news:<source_key>:<slug>"`. Check both `articles.dedupe_key` and `articles.slug`.
- **`economic-calendar.json`:** Upsert `ON CONFLICT (source_id, source_event_key) DO UPDATE`.

---

## 5. Import Instructions for Codex

1. **Seed Missing Sources First:** Review `data/import/source-registry.json` and insert/verify source keys referenced in these datasets (`bse`, `nse`, `ecb`, `boe`, `boj`, `theipolist`, etc.) in `public.sources` with accurate `authorization_status` (`approved`, `pending`, or `denied`). Note `20261212065704_source_review.sql` and `20261212155003_india_editorial_intake.sql` already seed `pib`, `rbi`, `sebi`, `issues`, `finance`, `mospi`, `fed`, `infosys`, and `ogd`.
2. **Import `publication_ready` Arrays Only on First Pass:**
   - Parse `data/import/news.json["publication_ready"]` (`32` articles) and `data/import/economic-calendar.json["publication_ready"]` (`16` events).
   - Resolve `source_id` by matching `source_key` against `public.sources.key`.
   - Either adapt `scripts/editorial-import.mjs` to read the normalized `publication_ready` arrays and emit idempotent SQL/API payloads, or batch-POST up to `100` items per call to `/api/v1/desk` per `DATA_SOURCES.md`.
3. **Hold `unresolved_permissions` in Staging:** Keep `ipos.json["unresolved_permissions"]`, `filings.json["unresolved_permissions"]`, `news.json["unresolved_permissions"]`, and `economic-calendar.json["unresolved_permissions"]` un-published until respective rights/licenses are cleared in `public.sources`.

---

## 6. Recommended Free/Low-Cost Update Schedules (`₹0` Recurring Target)

| Source / Feed | Method | Cadence (IST) | Notes |
| --- | --- | --- | --- |
| **RBI Press Releases & WSS** | `pressreleases_rss.xml` + incremental PRID check | Every 2 hours (Mon–Fri 09:00–20:00 IST) | Cross-check direct `BS_PressReleaseDisplay.aspx?prid=` if RSS lags. |
| **English PIB (Finance/Commerce/MoSPI/Cabinet)** | `allRel.aspx?reg=3&lang=1` + ministry filter | Every 2 hours (08:00–21:00 IST) | Prefer English HTML over `RssMain.aspx` (observed serving Hindi). |
| **Federal Reserve Monetary & Press** | `press_all.xml` & `press_monetary.xml` | Every 4 hours (plus 00:30 IST post-FOMC) | Public domain; tiny XML payload. |
| **US BLS Schedule** | Registered free BLS Public Data API v2 / `MM_sched.htm` | Weekly (Sundays) + post-release | Requires browser-compliant User-Agent or free BLS key. |
| **OGD India** | `data.gov.in/backend/dms/v1/rss.xml` + API | Daily | Attribute ministry + GODL license. |
| **SEBI / BSE / NSE / Registrars** | RSS (`sebirss.xml`, `notices.xml`, NSE XMLs) | Every 60 min (only after licensing/written permission) | Keep disabled in public routes until `authorization_status='approved'`. |

---

## 7. Backend Requirements for Codex

1. **Extend `public.sources` Migration:** Seed `bse`, `nse`, `ecb`, `boe`, `boj`, `tcs`, `ril`, `theipolist`, and `tradingview` rows from `data/import/source-registry.json` (keeping restricted entries `pending` or `denied`).
2. **Add Optional Calendar UI Metadata Columns:** Consider adding nullable `country`, `display_timezone`, and `confirmation_status` (`confirmed` | `tentative`) columns to `public.calendar_events`, matching the frontend Smart Economic Calendar contract.
3. **Allow `public.ipos` Price-Band-Pending (`TBA`) Inserts:** Check `20261212064533_website.sql` `NOT NULL` / `CHECK` constraints if importing upcoming RHPs/UDRHPs prior to price-band announcement (`price_low`, `price_high`, `lot_size` nullable when `status = 'upcoming'`).
4. **Update `scripts/editorial-import.mjs` Allowlist (only for approved sources):** Maintain strict fail-closed host verification so only `authorization_status = 'approved'` sources can be promoted automatically to public endpoints.
