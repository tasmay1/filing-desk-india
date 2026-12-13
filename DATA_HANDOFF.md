# Filing Desk India — Financial Data Handover (`gemini/financial-data`)

- **Prepared By:** Gemini Financial Data Research & Licensing Compliance Agent
- **Handover Date:** `2026-12-13T16:40:00Z` (`2026-12-13 22:10 IST`)
- **Branch:** `gemini/financial-data` (synced with `main` `8be2d79` after [PR #3](https://github.com/tasmay1/filing-desk-india/pull/3) merged at `ddd8528`; follow-up reconciliation ready for [Compare / New PR](https://github.com/tasmay1/filing-desk-india/compare/main...gemini/financial-data?expand=1))
- **Target Consumer:** OpenAI Codex (Database Integration, Source Approval Workflow, Controlled Editorial Ingestion & Production Deployment)

---

## 1. Strict Separation: Legally Cleared vs. Restricted / Pending Records

Following a strict line-by-line reconciliation against [`SOURCE_PERMISSIONS.md`](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/filing-desk-india-data/SOURCE_PERMISSIONS.md), `MASTER_PROGRESS.md`, `MARKET_DATA_COMPLIANCE.md`, and live official policies, `publication_ready` now contains **strictly items cleared both upstream and in `SOURCE_PERMISSIONS.md`**. All remaining records sit cleanly inside `unresolved_permissions` with explicit `permission_status` sub-classifications (`13` cleared / `144` unresolved out of `157` total).

| Deliverable File | Target Supabase Table | Total Verified | `publication_ready` (Strictly Cleared) | `unresolved_permissions` (Separated) | Breakdown of `unresolved_permissions` |
| --- | --- | ---: | ---: | ---: | --- |
| `data/import/ipos.json` | `public.ipos` | 23 | 0 | 23 | `23` `sebi` pending SEBI mail + 3rd-party issuer confirmation |
| `data/import/filings.json` | `public.filings` | 47 | 0 | 47 | `36` `bse` + `5` `nse` (licensing required) + `6` `sebi` (pending consent) |
| `data/import/news.json` | `public.articles` | 46 | **7** | **39** | `7` cleared = exact 7 English PIB PRIDs in `SOURCE_PERMISSIONS.md`. Unresolved `39` = `15` `rbi` (internal-link & DB block, incl. `6` matching `rbi_notices` candidate PRIDs) + `6` additional English PIB PRIDs pending owner review + `4` Board-only public-domain Fed releases pending owner review + `2` multi-agency Fed needing screening + `12` `sebi`/`bse`/`nse`/`finance` |
| `data/import/economic-calendar.json` | `public.calendar_events` | 41 | **6** | **35** | `6` cleared = `1` PIB WPI PRID `2336762` + `2` Fed FOMC dates (`Dec 30 2026`, `Jan 27 2027`) + `3` Jan 2027 BLS release dates (`01_sched.htm`). Unresolved `35` = `6` Feb/Mar 2027 BLS pending monthly reconfirmation + `3` `rbi` (internal-link/DB blocked) + `1` `eaindustry.nic.in` unverified host + `25` `sebi`/`mospi`/`ecb`/`boe`/`boj`/`bse`/`nse`/`finance` |
| **Combined Totals** | **4 content tables** | **157** | **13** | **144** | Zero restricted/RBI/unreviewed items left in `publication_ready` |

### Cleared News Items (`news.json["publication_ready"]`, `7` records)
Only original editorial articles referencing the exact **7 owner-reviewed & copyright-cleared English PIB PRIDs** (`pib.gov.in/content/3604_2_CopyrightPolicy.aspx?lang=1&reg=3` + `SOURCE_PERMISSIONS.md`):
- PRIDs `2348691`, `2348278`, `2347914`, `2347826`, `2343758`, `2336762`, `2335416`.

### Cleared Calendar Events (`economic-calendar.json["publication_ready"]`, `6` records)
- **English PIB (`1`):** `cal:pib:in-wpi-nov-2026` (`PRID=2336762`).
- **Federal Reserve Board (`2`):** `cal:fed:fed-fomc-minutes-2026-12-30` (`fomccalendars.htm`), `cal:fed:fed-fomc-decision-2027-01-27` (`monetary20261112a.htm`).
- **U.S. BLS (`3`):** Jan 2027 schedule events verified on `bls.gov/schedule/2027/01_sched.htm` (`cal:bls_schedule:us-bls-nfp-dec-2026`, `us-bls-cpi-dec-2026`, `us-bls-ppi-dec-2026`).

### Source Registry (`data/import/source-registry.json` -> `public.sources`)
- **Total Entries:** `39` (`5` existing baseline `approved` entries unchanged: `pib`, `rbi`, `fed`, `bls_schedule`, `ogd`; `29` `pending`; `5` `denied`).
- **Four-Way Permission Separation:** Every source distinguishes `manual_editorial_use`, `automated_collection_allowed`, `ai_use_allowed`, and `commercial_use_allowed` / `web_redistribution_allowed` / `android_redistribution_allowed`, plus `runtime_production_scope`, `official_contact`, and `policy_clauses`.
- **Never Bulk-Copy Registry Approvals to Production DB:** `MASTER_PROGRESS.md` & `SOURCE_PERMISSIONS.md` enforce `no automated PIB job`, `no AI`, and `production DB blocks generic rbi public display`.

---

## 2. Official Licensing Evidence & Verified `₹0` Alternatives

Full permission matrix and verified policy URLs appear in [`PERMISSION_REQUESTS.md`](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/filing-desk-india-data/PERMISSION_REQUESTS.md). Key findings:

### A. Official Policy Evidence (Verified Live HTTP Statuses & Clauses)
- **SEBI (`pending`):** [`https://www.sebi.gov.in/website-policy.html`](https://www.sebi.gov.in/website-policy.html) (HTTP 200; contact `sebi@sebi.gov.in` / [`contact-us.html`](https://www.sebi.gov.in/contact-us.html)) — reproduction requires *"taking proper permission by sending a mail to us"* and excludes 3rd-party issuer/BRLM DRHP copyrights; direct outbound links are permitted upon informing SEBI if pages open in a new window with no framing. *(Note: earlier `/copyright-policy.html` path returned 404 and is corrected to `/website-policy.html`.)*
- **RBI (`approved` seed / `rbi_notices` manual candidate / generic display blocked):** [`https://www.rbi.org.in/Scripts/Disclaimer.aspx`](https://www.rbi.org.in/Scripts/Disclaimer.aspx) (HTTP 200; contact `helpdoc@rbi.org.in` / [`ContactUs.aspx`](https://rbi.org.in/Scripts/ContactUs.aspx)) — permits accurate unchanged reproduction with attribution, excludes 3rd-party material and endorsement, AND under **Hyper Linking Policy** strictly prohibits caching, framing, and **internal-page deep linking without prior permission** (homepage link requires written notice).
- **English PIB (`approved` for reviewed PRIDs only):** [`https://www.pib.gov.in/content/3604_2_CopyrightPolicy.aspx?lang=1&reg=3`](https://www.pib.gov.in/content/3604_2_CopyrightPolicy.aspx?lang=1&reg=3) (HTTP 200) — permits free reproduction without prior approval upon accuracy & attribution, excluding 3rd-party copyright. Keep `automated_collection_allowed = false` per `SOURCE_PERMISSIONS.md` (`no automated PIB job`).
- **OGD India (`approved` candidate / check per-resource license):** [`https://www.data.gov.in/terms-of-use`](https://www.data.gov.in/terms-of-use) & [`https://www.data.gov.in/Godl`](https://www.data.gov.in/Godl) (HTTP 200; Gazette `Gazette_Notification_OGDL.pdf`) — licensed under **GODL** per resource `license` metadata element. Live catalogs verified: [`eight-core-industries`](https://www.data.gov.in/catalog/eight-core-industries) (updated `13/12/2026`, CDO `dk.sinha75@gov.in`), `udyam-registration-msme-registration`, and `current-daily-price-various-commodities-various-markets-mandi`.
- **MoSPI (`pending`):** Advance Release Calendar PDF verified HTTP 200; `mospi.gov.in/copyright-policy` and `esankhyiki.mospi.gov.in` returned SPA shells during HTTP probe. Keep `pending` until static policy text & eSankhyiki API terms are confirmed.
- **NSE (`pending`, `marketdata@nse.co.in`) & BSE (`pending`, `datafeed.sales@bseindia.com` via [`marketdata.bseindia.com`](https://marketdata.bseindia.com/)):** Systematic corporate-filing/quote redistribution on commercial web & Android platforms requires formal exchange data agreements (`api.bseindia.com` & NSE JSON endpoints return `HTTP 403`).

### B. Eligible `₹0` Commercial Alternatives (Registered `pending` Owner Promotion)
1. **U.S. Treasury Fiscal Data API (`us_treasury_fiscal_data`, Public Domain):** [`https://fiscaldata.treasury.gov/api-documentation/`](https://fiscaldata.treasury.gov/api-documentation/) (contact `fiscaldata@fiscal.treasury.gov`) — free, unauthenticated REST JSON/CSV/XML; verified live India Treasury Reporting Rates of Exchange endpoint. Explicitly label as periodic Treasury accounting rates (not live spot FX).
2. **World Bank Open Data API v2 (`worldbank_open_data`, `CC BY 4.0` + mediation/arbitration addendum):** [`https://www.worldbank.org/ext/en/legal/terms-conditions/datasets`](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) (contacts `legalhelpdesk@worldbank.org`, `data@worldbankgroup.org`) — key-less JSON API v2; covers derived charts/tables with attribution; exclude non-CC third-party labels.
3. **`The IPO List` Factual Dataset Candidate (`theipolist`, `pending`):** [`https://theipolist.in/terms-of-service`](https://theipolist.in/terms-of-service) Sec 4 allows free commercial reuse of *"IPO facts and the IPO dataset (theipolist.in/ipo-data)"* with mandatory attribution `"The IPO List (theipolist.in)"` + source page link. Pipeline must ingest ONLY prospectus/exchange `"Fact"` fields, verify against SEBI/exchanges, and strip 100% of unofficial `"Estimate"` / opinion data ([`editorial-policy`](https://theipolist.in/editorial-policy)).
4. **Direct Corporate Issuers (PSU GIGW vs Private & RTAs):**
   - **Open GIGW PSU example:** `BHEL` ([`bhel.com/copyright-policy`](https://www.bhel.com/copyright-policy), HTTP 200) allows free accurate reproduction without prior permission; **Permission-required PSU counter-example:** `GAIL` ([`gailonline.com/CopyrightPolicy.html`](https://www.gailonline.com/CopyrightPolicy.html), HTTP 200) requires sending a permission mail first. `POWERGRID` Hindi `/copyright-policy` carries GIGW open permission text (verify English `/en/copyright-policy` body).
   - **Private Corporate IR (`Infosys` `denied`; `TCS`, `RIL`, `HDFC Bank`, `ICICI Bank`, `Wipro`, `Bajaj Finserv` `pending`) & RTAs (`KFinTech` [terms](https://www.kfintech.com/terms-of-use/), `MUFG Intime`):** Outbound reference links only until written consent; never scrape PAN/allotment endpoints.
5. **Disqualified `₹0` API Traps:**
   - **FRED (`fred_stlouisfed`, `denied`):** Legal Terms prohibit AI/ML/LLM usage, prohibit API caching/archiving, and prohibit commercial redistribution of third-party series.
   - **IMF (`imf_data`, `pending`):** Prohibits commercial reuse, automated bulk extraction, and AI/LLM training without written permission (`copyright@imf.org`).

---

## 3. Free Market Widgets With Confirmed Commercial-Use Rights

- **Confirmed Free Commercial Market Widgets:** **`0` (None Confirmed).**
- **Audited Providers (All Denied / Non-Commercial on Free Plans):**
  - **TradingView (`denied`):** [`https://www.tradingview.com/policies/`](https://www.tradingview.com/policies/) Section 3 states widgets and market data are strictly personal or internal business **display-only** (*"we do not permit commercial usage of any of our services or APIs"*) and extends bans to AI/MCP clients; paid personal plans do not unlock commercial widget embeds; Asia-Pacific docs omit NSE and list BSE as EOD-only. Kept disabled publicly per `MARKET_DATA_COMPLIANCE.md`.
  - **Finnhub (`denied`):** [`https://finnhub.io/terms-of-service`](https://finnhub.io/terms-of-service) — personal-only plans explicitly ban business usage and redistribution.
  - **Investing.com (`denied`):** [`https://www.investing.com/about-us/terms-and-conditions`](https://www.investing.com/about-us/terms-and-conditions) — bans commercial/business display without Fusion Media agreement (`tools@investing.com`).
- **Compliant `₹0` Visualization Strategy:** Render interactive charts/treemaps natively in the frontend using Apache-2.0 libraries (`Apache ECharts` or `TradingView Lightweight Charts`, containing zero bundled exchange data) populated strictly with cleared `₹0` open datasets (`OGD Eight Core Industries`, `World Bank CC BY 4.0`, `U.S. Treasury Fiscal Data`), leaving Indian stock heatmaps off until BSE/NSE/TradingView commercial contracts are executed.

---

## 4. Schema Mapping, Import Guidance & Backend Handoff

### Field Mapping & Deduplication
- `ipos.json` -> `public.ipos` (`dedupe_key = "ipo:dec-2026:<slug>"`, strip advisory fields `dates_confirmation`, `offer_notes`, `permission_status`, `permission_notes`).
- `filings.json` -> `public.filings` (`dedupe_key = "filing:<exchange>:<symbol_or_code>:<type>:<id>"`).
- `news.json` -> `public.articles` (`dedupe_key = "news:<source_key>:<slug>"`, promote ONLY `publication_ready` items after editor verification).
- `economic-calendar.json` -> `public.calendar_events` (`ON CONFLICT (source_id, source_event_key) DO UPDATE`).

### Codex Backend & PR Notes
1. **Import Strictly Cleared Envelopes:** Extract flat arrays (`jq '.publication_ready'`) when submitting to `/admin/imports` (`apps/web/lib/batch.ts`). Do NOT import `unresolved_permissions` into public tables, and never bulk-copy `data/import/source-registry.json` into `public.sources`.
2. **Preserve Runtime Locks:** Keep `no AI`, `no automated PIB job`, `production DB blocks generic rbi public display`, and `TradingView disabled publicly` active in `scripts/editorial-import.mjs` and public API routes.
3. **Dispatch Prepared Permission Emails (Appendix A below / `PERMISSION_REQUESTS.md`):** Send requests for SEBI, RBI, NSE, BSE, TradingView, and target issuers before unlocking gated feeds or Indian exchange widgets.
4. **Post-PR #3 Merge & Follow-Up Sync (`8be2d79`):** PR #3 (`053be5a`) was merged into `main` at `ddd8528`, followed by Codex review `8be2d79` noting that `32` news / `16` calendar items still contained generic RBI and unreviewed PIB/Fed rows. This follow-up reconciliation commit cleanly merges `origin/main` (`8be2d79`), isolates strictly `7` cleared news articles and `6` cleared calendar events in `publication_ready`, and moves all `144` remaining records into `unresolved_permissions` for a clean follow-up PR (`main...gemini/financial-data`).

---

## Appendix A — Prepared Permission Request Emails (`₹0` / Attribution-Compliant)

Replace bracketed placeholders (`[Your Full Name & Designation]`, `[Legal Entity / Domain Details]`, `[Production Domain]`, `[Reply Email]`, `[Phone Number]`) before sending. Full compliance matrix and issuer table are in [`PERMISSION_REQUESTS.md`](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/filing-desk-india-data/PERMISSION_REQUESTS.md).

### 1. SEBI (`sebi@sebi.gov.in` & [Contact Form](https://www.sebi.gov.in/contact-us.html))
**Subject:** Request for Permission Under SEBI Website Policy for Factual Display & Outbound Referencing — Filing Desk India
```text
Dear SEBI Website Administration / Information Officer,

Greetings from Filing Desk India ([Production Domain]). We operate an educational financial information platform ("Financial Markets. Simplified.") via our website and Android application.

In compliance with SEBI's Website Policy (https://www.sebi.gov.in/website-policy.html):
1. Notice of Direct Linking: We hereby inform SEBI of outbound links from our platform to https://www.sebi.gov.in/. All links will open in a new browser tab/window without framing, carrying prominent SEBI attribution and publication dates.
2. Permission Request for Limited Factual Metadata: Pursuant to SEBI's Copyright Policy requiring mail permission prior to reproduction, we request written permission to display accurate, unchanged factual metadata (document title, filing/release date, department, entity name, and official SEBI link) from your website and sebirss.xml RSS feed (>= 60 min polling TTL, zero bulk PDF mirroring, zero misleading context). Third-party copyrighted DRHP/RHP materials will remain excluded unless independently cleared by copyright holders, and zero SEBI content is used for AI model training or buy/sell advice.

Kindly confirm if any specific attribution wording or conditions apply.

Warm regards,
[Your Full Name & Designation] | Filing Desk India ([Legal Entity / Domain Details])
[Reply Email] | [Phone Number]
```

### 2. RBI (`helpdoc@rbi.org.in` & [Contact Form](https://rbi.org.in/Scripts/ContactUs.aspx))
**Subject:** Written Notice for Homepage Linking & Request for Permission to Deep-Link Internal Pages and Display Official RBI Press Notices — Filing Desk India
```text
Dear Reserve Bank of India Website / Communication Team,

Greetings from Filing Desk India ([Production Domain]). Having reviewed RBI's Disclaimer, Copyright Policy, and Hyper Linking Policy (https://www.rbi.org.in/Scripts/Disclaimer.aspx):
1. Written Homepage Linking Notice: Please treat this email as written notice of our outbound link to https://www.rbi.org.in/.
2. Prior Permission Request for Internal Page Hyper-Linking: Because RBI's Hyper Linking Policy requires prior request and permission before linking to internal pages, we respectfully request written permission to link directly to official internal RBI press release/notification pages (BS_PressReleaseDisplay.aspx?prid=...) and data.rbi.org.in pages without framing or caching.
3. Public Display & RSS Polling Scope: We request permission to display accurate, unmodified factual RBI announcements (MPC decisions, auction calendars, FX reserves, regulatory notices) on web and Android with explicit RBI attribution and zero implied endorsement, alongside clarifying permitted RSS polling (pressreleases_rss.xml) for indexing factual titles/dates without AI rewriting. Generic RBI public display remains paused pending your reply.

Sincerely,
[Your Full Name & Designation] | Filing Desk India ([Legal Entity / Domain Details])
[Reply Email] | [Phone Number]
```

### 3. NSE / NDAL (`marketdata@nse.co.in`)
**Subject:** Inquiry Regarding Licensing / Startup Tier for Corporate Filings & Delayed Index Display — Filing Desk India
```text
Dear NSE Data & Analytics Services (NDAL) / Market Data Licensing Team,

On behalf of Filing Desk India ([Production Domain], educational retail finance web & Android platform), we wish to inquire about formal NDAL licensing and pricing (including any startup, educational, or EOD/delayed tiers) for:
1. Official corporate announcement headlines, board meeting/action dates, and reference links (free retail educational display, zero AI training, zero data resale);
2. Display-only delayed (15+ min) or end-of-day Nifty 50 / Bank Nifty index summary with mandatory NSE attribution (zero non-display/algo usage).

We strictly prohibit unauthorized scraping of nseindia.com and await formal NDAL onboarding terms.

Best regards,
[Your Full Name & Designation] | Filing Desk India ([Legal Entity / Domain Details])
[Reply Email] | [Phone Number]
```

### 4. BSE Market Data Sales (`datafeed.sales@bseindia.com`, CC `datafeed@bseindia.com`)
**Subject:** Licensing Inquiry: Corporate Announcements Metadata & Delayed/EOD SENSEX Display — Filing Desk India
```text
Dear BSE Market Data Sales Team,

Following our review of BSE Market Data Services (https://marketdata.bseindia.com/), Filing Desk India ([Production Domain]) inquires about licensing terms and pricing tiers (including any startup or EOD-only tiers) for:
1. Public website & Android display of official BSE corporate announcement titles, timestamps, and attachment reference links;
2. Informational delayed/EOD SENSEX display with mandatory BSE branding and delay notices (zero non-display/algo usage or third-party API redistribution).

We do not access api.bseindia.com automatically without an active agreement and appreciate your vendor agreement documentation.

Sincerely,
[Your Full Name & Designation] | Filing Desk India ([Legal Entity / Domain Details])
[Reply Email] | [Phone Number]
```

### 5. TradingView (`legal@tradingview.com` & [Widget FAQ General Form](https://www.tradingview.com/widget-docs/faq/general/))
**Subject:** Commercial Website & Android WebView Financial Widget Agreement Inquiry — Filing Desk India
```text
Dear TradingView Legal & Business Partnerships Team,

Per TradingView Policies Section 3 (https://www.tradingview.com/policies/), which restricts standard/free widgets to personal or internal business use and requires a separate commercial agreement, Filing Desk India ([Production Domain]) has kept public widgets disabled.

We request commercial licensing options/pricing for embedding TradingView charts, tickers, and heatmaps on our website and Android WebView client while preserving unmodified TradingView attribution, adhering to Asia-Pacific / BSE exchange rules (Data FAQ), and enforcing zero data extraction, non-display use, or AI/MCP connections.

Thank you,
[Your Full Name & Designation] | Filing Desk India ([Legal Entity / Domain Details])
[Reply Email] | [Phone Number]
```

### 6. Direct Corporate Issuer / PSU (`GAIL`, `HDFC Bank`, `ICICI Bank`, `Wipro`, `Bajaj Finserv`, `TCS`, `Infosys`, `RIL`)
**Subject:** Request for Permission to Cite & Index Official Investor Relations Press Releases — Filing Desk India
```text
Dear [Company Name] Investor Relations / Corporate Communications Team,

Filing Desk India ([Production Domain]) requests written permission to index factual metadata (headline, release date, category, concise unmodified factual summary, and prominent outbound link back to your official IR announcement URL) on our website and Android app, with full "[Company Name] Investor Relations" attribution, zero endorsement implication, and zero AI training usage. Until approved, your IR portal is referenced only via basic outbound links.

Warm regards,
[Your Full Name & Designation] | Filing Desk India ([Legal Entity / Domain Details])
[Reply Email] | [Phone Number]
```
