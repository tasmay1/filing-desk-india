# Filing Desk India — Financial Data Handover (`gemini/financial-data`)

- **Prepared By:** Gemini Financial Data Research & Licensing Compliance Agent
- **Handover Date:** `2026-12-13T16:30:00Z` (`2026-12-13 22:00 IST`)
- **Branch:** `gemini/financial-data` (targeting `main` via PR #3)
- **Target Consumer:** OpenAI Codex (Database Integration, Source Approval Workflow, Controlled Editorial Ingestion & Production Deployment)

---

## 1. Dataset Summary & Record Counts

No restricted IPOs, exchange filings, or copyrighted news records were added after the baseline licensing freeze. The focus of this update is resolving commercial-use, automation, AI, and heatmap licensing restrictions at `₹0` additional recurring cost.

| Deliverable File | Target Supabase Table | Total Verified Records | `publication_ready` | `unresolved_permissions` |
| --- | --- | ---: | ---: | ---: |
| `data/import/ipos.json` | `public.ipos` | 23 | 0 | 23 |
| `data/import/filings.json` | `public.filings` | 47 | 0 | 47 |
| `data/import/news.json` | `public.articles` | 46 | 32 | 14 |
| `data/import/economic-calendar.json` | `public.calendar_events` | 41 | 16 | 25 |
| **Combined Content Totals** | **4 content tables** | **157** | **48** | **109** |

### Source Registry & Licensing Matrix (`data/import/source-registry.json` + [`PERMISSION_REQUESTS.md`](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/filing-desk-india-data/PERMISSION_REQUESTS.md))

- **Total Documented Sources:** `39` (expanded from `19` to cover open-data alternatives, PSU vs private issuer differences, RTAs, and disqualified widgets/APIs)
- **Existing Baseline Approved (`authorization_status = 'approved'` — unchanged):** `5` (`pib`, `rbi`, `fed`, `bls_schedule`, `ogd`)
- **Pending Owner Review / Written Consent (`authorization_status = 'pending'`):** `29` (all newly researched open-data & issuer candidates remain `pending` until Codex/owner promotes them in DB)
- **Denied (`authorization_status = 'denied'`):** `5` (`infosys`, `tradingview`, `fred_stlouisfed`, `finnhub_widgets`, `investing_widgets`)
- **Four-Way Permission Flags Per Entry:** Every record in `source-registry.json` separates `manual_editorial_use`, `automated_collection_allowed`, `ai_use_allowed`, `commercial_use_allowed`, `web_redistribution_allowed`, `android_redistribution_allowed`, and `runtime_production_scope`.

> **CRITICAL CODEX & PR #3 SAFETY WARNING (`MASTER_PROGRESS.md` & `SOURCE_PERMISSIONS.md`):**
> 1. **Production database currently blocks generic `rbi` public display.** Even though `rbi` carries an upstream seed flag, generic `rbi` RSS ingestion is restricted to private discovery, and RBI's Disclaimer & Hyper Linking Policy prohibits internal-page deep-linking without prior written consent via `helpdoc@rbi.org.in`. **Do NOT bulk-publish generic `rbi` rows from `news.json["publication_ready"]` or `economic-calendar.json["publication_ready"]`!** Limit initial RBI publishing strictly to the manually cleared `rbi_notices` scope in [`SOURCE_PERMISSIONS.md`](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/filing-desk-india-data/SOURCE_PERMISSIONS.md) (`PRIDs 64116, 64170, 64172, 64182, 64187, 64188, 64189` with unchanged/original factual write-ups).
> 2. **Do NOT copy `data/import/source-registry.json` directly into production `public.sources` approvals.** Preserving existing `SOURCE_PERMISSIONS.md` gates is mandatory.
> 3. **PIB & Fed AI/Automation Gates:** `SOURCE_PERMISSIONS.md` approves only specific reviewed English PIB PRIDs (`no automated PIB job`) and public-domain Fed calendar/monetary releases (`no AI inferred`).

---

## 2. Licensing Resolution Findings (`₹0` Policy & Official Policies Verified)

Full policy links, official contacts, and 6 copy-paste permission request emails (`SEBI`, `RBI`, `NSE`, `BSE`, `TradingView`, plus a `Direct Corporate / PSU Issuer` template) live in [`PERMISSION_REQUESTS.md`](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/filing-desk-india-data/PERMISSION_REQUESTS.md).

### A. Verified `₹0` Commercial Open-Data Alternatives (Candidates for Codex Promotion)
1. **U.S. Treasury Fiscal Data API** (`us_treasury_fiscal_data`, `Public Domain`): Key-less live REST API (`https://fiscaldata.treasury.gov/api-documentation/`) verified HTTP 200 on India Treasury Reporting Rates of Exchange (`v1/accounting/od/rates_of_exchange`) and U.S. Debt/Yield averages. Label periodic FX accounting reference rates clearly (not spot FX).
2. **World Bank Open Data Catalog API v2** (`worldbank_open_data`, `CC BY 4.0` + mediation/arbitration addendum): Key-less REST API (`https://api.worldbank.org/v2/...`) verified HTTP 200. Explicit dataset license (`https://www.worldbank.org/ext/en/legal/terms-conditions/datasets`) permits commercial reuse, derived charts, and tables upon attribution, excluding any third-party non-CC labeled datasets. *(Non-dataset WB site articles remain non-commercial.)*
3. **OGD India `data.gov.in` (`GODL`) Catalogs:** Verified live catalogs (`eight-core-industries` updated `13/12/2026`, `udyam-registration-msme-registration`, `current-daily-price-various-commodities-various-markets-mandi`). Must verify per-resource `license` metadata before public promotion (`Terms of Use` + `/Godl`).
4. **MoSPI `eSankhyiki` API Portal (`mospi_esankhyiki`):** Structured REST endpoints for CPI, WPI, NAS (GDP), IIP, PLFS (`https://esankhyiki.mospi.gov.in/`); keep `pending` until MoSPI static copyright-policy text & API commercial display terms are verified.
5. **Factual Indian IPO Data Candidate (`theipolist`):** `theipolist.in/terms-of-service` Section 4 explicitly grants free commercial reuse of *"IPO facts and the IPO dataset (theipolist.in/ipo-data)"* with mandatory credit `"The IPO List (theipolist.in)"` and link to the exact source page. If promoted by the owner, pipeline MUST parse strictly prospectus/exchange `"Fact"` entries (cross-checked with SEBI/exchange notices) and strip 100% of unofficial `"Estimate"` / opinion content.

### B. Direct Issuer Disclosures (PSU vs. Private & RTAs)
- **PSUs are non-uniform:** `BHEL` (`https://www.bhel.com/copyright-policy`, HTTP 200) explicitly allows free reproduction in any format without prior permission upon accurate, non-misleading reproduction and attribution (GIGW policy); `POWERGRID` (`https://www.powergrid.in/copyright-policy` Hindi text) carries the same GIGW rule (verify full English `/en/copyright-policy` text before automation); whereas `GAIL` (`https://www.gailonline.com/CopyrightPolicy.html`, HTTP 200) requires *"taking proper permission by sending a mail to us"* first.
- **Private Corporate IR (`Infosys` denied; `TCS`, `Reliance`, `HDFC Bank`, `ICICI Bank`, `Wipro`, `Bajaj Finserv` pending):** Terms restrict usage to personal/non-commercial viewing and forbid public/commercial redistribution without written consent. Outbound links only until written email clearance is archived.
- **RTAs (`KFinTech`, `MUFG Intime`):** Outbound portal links only; never scrape allotment endpoints or collect user PAN/bank/DP credentials.

### C. Market Heatmap Widgets & Disqualified `₹0` APIs
- **No free commercial Indian stock heatmap widget exists:**
  - **TradingView** (`https://www.tradingview.com/policies/` Sec 3): Strictly personal/internal business display-only; *"we do not permit commercial usage of any of our services or APIs"*; Section 3 extends bans to MCP/AI clients; Asia-Pacific widgets omit NSE and serve BSE EOD-only ([FAQ Data](https://www.tradingview.com/widget-docs/faq/data/)). Kept `denied` (`MARKET_DATA_COMPLIANCE.md`).
  - **Finnhub** (`https://finnhub.io/terms-of-service`): All listed/free plans strictly personal use with non-redistribution Subscriber Agreement. Kept `denied`.
  - **Investing.com** (`https://www.investing.com/about-us/terms-and-conditions`): Prohibits commercial/business display without Fusion Media written permission (`tools@investing.com`). Kept `denied`.
  - **FRED** (`https://fred.stlouisfed.org/legal/`) & **IMF** (`copyright@imf.org`): Explicitly prohibit AI/ML/LLM ingestion, API caching/archiving (FRED), and unapproved commercial redistribution. Use World Bank + U.S. Treasury + Fed + BLS directly instead.
- **Recommended `₹0` Heatmap Strategy:** Render interactive treemaps/charts cleanly client-side using open-source Apache-2.0 libraries (e.g., **Apache ECharts** or **TradingView Lightweight Charts** containing zero third-party market feeds) backed strictly by cleared `₹0` open datasets (`OGD Eight Core Industries`, `World Bank CC BY 4.0`, `U.S. Treasury Fiscal Data`), leaving Indian stock heatmaps off until BSE/NSE/TradingView commercial contracts are executed.

---

## 3. Known Data Limitations

- **IPO Price Bands & Financial Granularity:** `Carlsberg India Limited`, `Hotel Polo Towers Limited`, and `NDR InvIT Trust` have `price_low: null`, `price_high: null`, `lot_size: null`, and `minimum_application_rupees: null` (RHP bands not notified at probe date). Allotment/listing dates for open/upcoming IPOs carry explicit `dates_confirmation` (`confirmed` vs `tentative`).
- **Filings Coverage:** `47` material disclosures verified via official PDF/RSS URLs stay in `unresolved_permissions` because NSE (`marketdata@nse.co.in`) and BSE (`datafeed.sales@bseindia.com`) commercial feeds are uncontracted and JSON APIs return `HTTP 403`.
- **News & Calendar Controls:** `news.json` (`46`) and `economic-calendar.json` (`41`, with `consensus_value = null` everywhere to prevent fabrication) separate cleared public-domain/attributed sources from `sebi`, `nse`, `bse`, `ecb`, `boe`, `boj`, and `mospi`. Even within `news.json["publication_ready"]` (`32`), Codex must filter `rbi` items down to `SOURCE_PERMISSIONS.md`-cleared `rbi_notices` PRIDs.

---

## 4. Schema Mapping & Deduplication Rules

### Field Mapping to Existing Supabase Tables

1. **`ipos.json` -> `public.ipos`** (`source_key` -> `public.sources.id`)
   - Maps `company_name`, `slug`, `industry`, `description`, `segment`, `status`, `exchange`, `open_date`, `close_date`, `allotment_date`, `listing_date`, `price_low`, `price_high`, `lot_size`, `minimum_lots`, `minimum_application_rupees`, `issue_size_rupees`, `fresh_issue_rupees`, `offer_for_sale_rupees`, `promoters`, `lead_managers`, `registrar`, `purpose`, `rhp_url`, `drhp_url`, `official_allotment_url`, `financials`, `strengths`, `risks`, `document_references`, `source_url`, `verified_at`, `dedupe_key`.
   - Strip advisory JSON fields (`dates_confirmation`, `offer_notes`, `permission_status`, `permission_notes`) during import or store as non-public metadata.
2. **`filings.json` -> `public.filings`**
   - Maps `company_name`, `symbol`, `sector`, `category`, `title`, `summary`, `document_url`, `document_references`, `dedupe_key`, `announced_at`, `verified_at`.
3. **`news.json` -> `public.articles`**
   - Maps `headline`, `slug`, `summary`, `what_happened`, `why_it_matters`, `category`, `companies`, `sectors`, `important_numbers`, `source_url`, `source_day`, `source_published_at`, `published_at`, `verified_at`, `dedupe_key`, `status`, `is_breaking`. Default `status` is `"draft"`; promote only owner-cleared records.
4. **`economic-calendar.json` -> `public.calendar_events`**
   - Maps `title`, `category`, `region`, `importance`, `all_day`, `starts_at`, `ends_at`, `previous_value`, `consensus_value`, `actual_value`, `source_url`, `source_event_key`, `verified_at`. Advisory keys `country`, `display_timezone`, `confirmation_status` aid IST/tentative UI badges.

### Deduplication Rules

- **`ipos.json`:** `dedupe_key = "ipo:dec-2026:<slug>"` (upsert `ON CONFLICT (slug) DO UPDATE`).
- **`filings.json`:** `dedupe_key = "filing:<exchange>:<symbol_or_code>:<type>:<id>"` (`ON CONFLICT (dedupe_key) DO NOTHING`).
- **`news.json`:** `dedupe_key = "news:<source_key>:<slug>"` (check `articles.dedupe_key` and `articles.slug`).
- **`economic-calendar.json`:** Upsert `ON CONFLICT (source_id, source_event_key) DO UPDATE`.

---

## 5. Import & CI Compatibility Instructions for Codex

1. **Envelope vs. `/admin/imports` (`apps/web/lib/batch.ts`):** `scripts/check-handoff.mjs` on `main` (`566478c`) now validates `{ metadata, publication_ready, unresolved_permissions }` envelopes directly during PR CI. When importing into `/admin/imports` or `batch.ts`, extract the flat array (e.g. `jq '.publication_ready'`) AND filter out unapproved `rbi` generic rows until `helpdoc@rbi.org.in` / DB rules permit `rbi` public display.
2. **Never Auto-Promote `source-registry.json`:** Review `data/import/source-registry.json` manually against `SOURCE_PERMISSIONS.md` before inserting or updating rows in `public.sources`.
3. **Hold `unresolved_permissions` Off Public Routes:** Keep `ipos.json`, `filings.json`, and `unresolved_permissions` items in private review staging until email replies (from templates in `PERMISSION_REQUESTS.md`) or DB open-data approvals are recorded.

---

## 6. Candidate Update Schedules (Activate Only After Source Approval)

| Source / Feed | Method | Suggested Cadence (IST) | Current Permission Gate |
| --- | --- | --- | --- |
| **World Bank API v2** | `api.worldbank.org/v2/...` JSON | Daily / Weekly | Eligible `CC BY 4.0` — promote candidate in `public.sources` first. |
| **U.S. Treasury Fiscal Data API** | `api.fiscaldata.treasury.gov/...` JSON | Daily | Eligible `Public Domain` — promote candidate + label periodic reference FX. |
| **OGD India (Eight Core / UDYAM / Mandi)** | `data.gov.in` catalog / registered API | Daily | Verify per-resource `license` metadata; promote out of private discovery. |
| **Federal Reserve & BLS Schedule** | `press_all.xml` / `press_monetary.xml` / BLS API | Every 4h / Weekly | Public domain; `no AI inferred`; supply compliant UA for BLS. |
| **English PIB** | `allRel.aspx?reg=3&lang=1` (`lang=1` HTML) | **DISABLED NOW** (Every 2h if cleared) | `SOURCE_PERMISSIONS.md`: manually reviewed PRIDs only (`no automated PIB job`). |
| **RBI Press Releases & DBIE** | `pressreleases_rss.xml` / `data.rbi.org.in` | **DISABLED NOW** | Production DB blocks RBI public display; send RBI permission + deep-link email first. |
| **SEBI / BSE / NSE / Issuers / TradingView** | RSS / Licensed Feeds / Commercial Widgets | **DISABLED NOW** | Do not enable automation or public widgets without written reply/contract. |

---

## 7. Backend Requirements for Codex

1. **Dispatch & Track Permission Emails (`PERMISSION_REQUESTS.md`):** Send tailored emails to **SEBI** (`sebi@sebi.gov.in`), **RBI** (`helpdoc@rbi.org.in`), **NSE** (`marketdata@nse.co.in`), **BSE** (`datafeed.sales@bseindia.com`), **TradingView** (`legal@tradingview.com` + widget form), and target issuers (`GAIL`, `HDFC Bank`, `ICICI Bank`, `Wipro`, `Bajaj Finserv`, `TCS`, `Infosys`, `RIL`).
2. **Promote Safe `₹0` Open-Data Seeds (After Owner Review):** Optionally seed `us_treasury_fiscal_data` (`Public Domain`) and `worldbank_open_data` (`CC BY 4.0`) + specific verified `GODL` catalogs (`ogd_eight_core_industries`) to power macro charts and self-rendered Apache-2.0 sector heatmaps at `₹0` cost.
3. **Preserve `no-AI` & `no-RBI-bulk-display` Runtime Guards:** Ensure `scripts/editorial-import.mjs` keeps generic `rbi` RSS, `sebi`, `nse`, `bse`, and `ai_use_allowed = false` feeds blocked from public routes until explicitly unlocked in `SOURCE_PERMISSIONS.md`.
4. **Calendar & TBA IPO Nullable Columns:** Support nullable `country`, `display_timezone`, `confirmation_status` (`confirmed` | `tentative`) in `public.calendar_events` and nullable TBA price bands on `upcoming` IPOs when approved sources become active.
