# Filing Desk India — Data Licensing Resolution & Permission Requests

- **Branch:** `gemini/financial-data` (PR #3 targeting `main`)
- **Prepared:** `2026-12-13`
- **Operating Policy:** Strict low-risk legal compliance, **`₹0` additional recurring infrastructure cost target**, and **no modification to existing production approvals** in [`SOURCE_PERMISSIONS.md`](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/filing-desk-india-data/SOURCE_PERMISSIONS.md).

> **Core Compliance Rule:** Publicly accessible URLs, RSS feeds, free personal widget embeds, and free API tiers are **not** automatically licensed for commercial website display, native Android redistribution, bulk caching, or AI processing. Every source below separates those rights cleanly.

---

## 1. Permission Separation Model (Four Distinct Rights)

| Right Dimension | What It Covers in Filing Desk India | Default Without Explicit Clearance |
| --- | --- | --- |
| **1. Manual Editorial Research** | Human verification of facts, original factual journalism/summaries authored by editors, verifying dates and source URLs. | Permitted where public inspection applies and no scraping/republishing ban is breached (credit primary source). |
| **2. Automated Collection** | Scheduled GitHub Actions / Edge Functions / backend RSS/JSON polling without human review per item. | **Disabled** unless the source's Terms explicitly permit programmatic reuse AND `SOURCE_PERMISSIONS.md` / DB flags enable automation. |
| **3. AI / LLM Processing** | Summarisation, headline rewriting, vector/RAG indexing, MCP feeding, or automated classification. | **Prohibited** across FRED, IMF, TradingView Sec 3, RBI/PIB auto-generation, and all restricted feeds. Kept `ai_use_allowed = false` in [`source-registry.json`](file:///C:/Users/LENOVO/.gemini/antigravity/scratch/filing-desk-india-data/data/import/source-registry.json). |
| **4. Commercial Web & Android Redistribution** | Displaying imported rows, PDFs, tables, widgets, or delayed quotes on the public website (`apps/web`) and native Android app (`apps/android`), including ad/subscription-ready layouts. | **Blocked** (`pending` or `denied`) until explicit license (`CC BY 4.0`, `GODL`, `Public Domain`, or written issuer/regulator/exchange consent) is documented. |

---

## 2. Verified Source Licensing & Rights Matrix

All existing `authorization_status` decisions in `data/import/source-registry.json` (`5` approved, plus baseline `pending`/`denied`) remain **unchanged**. New candidates discovered during this research audit are registered strictly as `pending` or `denied`.

### 2A. Indian Regulators, Government Portals & Exchanges

| Registry Key | Verified Policy / Terms URL | Official Contact | Manual Editorial | Auto Collection | AI Use | Commercial Web / Android Display | Verified Policy Clause & Operational Constraint |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `pib` (`approved` in DB seed) | [Copyright Policy](https://www.pib.gov.in/content/3604_2_CopyrightPolicy.aspx?lang=1&reg=3) | [Web Info Manager](https://www.pib.gov.in/WebInformationManager.aspx) | Yes | **No** (runtime) | **No** | Conditional (reviewed PRIDs only) | Grants free reproduction without prior approval upon accurate, non-misleading reuse & attribution (excluding 3rd-party copyright). `SOURCE_PERMISSIONS.md` clears only listed English PRIDs; *"no automated PIB job"* is enabled yet. |
| `rbi` (`approved` in DB seed, display restricted) | [Disclaimer & Policies](https://www.rbi.org.in/Scripts/Disclaimer.aspx) | `helpdoc@rbi.org.in` / [ContactUs](https://rbi.org.in/Scripts/ContactUs.aspx) | Yes (`rbi_notices`) | **No** | **No** | **Conditional (`rbi_notices` manual only)** | Accurate unchanged reproduction allowed with RBI attribution (excl. 3rd-party material). **Hyper Linking Policy** strictly prohibits caching, framing, and **internal-page deep-linking without prior written permission**. Generic `rbi` RSS public display is currently blocked in production DB (`MASTER_PROGRESS.md`). |
| `ogd` (`approved` candidate seed) | [Terms of Use](https://www.data.gov.in/terms-of-use) & [GODL](https://www.data.gov.in/Godl) | [Contact Us](https://www.data.gov.in/contact-us) | Yes | Conditional | **No** | Conditional (check resource `license` field) | Datasets governed by individual `license` metadata under **GODL**. Always check resource-level license metadata and exclude third-party copyright resources. |
| `sebi` (`pending`) | [Website Policy](https://www.sebi.gov.in/website-policy.html) | `sebi@sebi.gov.in` / [Contact Us](https://www.sebi.gov.in/contact-us.html) | Conditional | **No** | **No** | **No** (outward link only after notice) | Reproduction of SEBI materials requires *"taking proper permission by sending a mail to us"* and excludes 3rd-party copyright (DRHP/RHP issuer content). Outbound links permitted without prior consent only if SEBI is informed, links open in a **new window**, and pages are never framed. |
| `mospi` / `mospi_esankhyiki` (`pending`) | [MoSPI Copyright](https://www.mospi.gov.in/copyright-policy) / [eSankhyiki](https://esankhyiki.mospi.gov.in/) | [eSankhyiki Portal](https://esankhyiki.mospi.gov.in/) | Conditional | **No** | **No** | **No** | Advance Release Calendar PDF (`2026-27`) verified live (`200`), while `copyright-policy` & `esankhyiki` served SPA shells during HTTP probe. Keep private discovery until MoSPI policy wording & eSankhyiki API terms are confirmed. |
| `bse` (`pending`) | [Market Data Portal](https://marketdata.bseindia.com/) | `datafeed.sales@bseindia.com` / `datafeed@bseindia.com` | Conditional | **No** | **No** | **No** | Corporate data, SENSEX indices, and real-time/EOD quotes require commercial agreement via `marketdata.bseindia.com`. `api.bseindia.com` enforces WAF (`HTTP 403`). |
| `nse` (`pending`) | [NSE India](https://www.nseindia.com/) | `marketdata@nse.co.in` | Conditional | **No** | **No** | **No** | Systematic announcement/equity/index redistribution for web & Android requires formal **NDAL** (NSE Data & Analytics Services) licensing. JSON endpoints enforce WAF (`HTTP 403`). |

### 2B. Eligible `₹0` Open-Data Macro & Factual IPO Alternatives

| Registry Key | Verified Policy / License URL | Upstream License | Cost (`₹`) | Commercial Display / Derived Charts | Caveats & Mandatory Attribution |
| --- | --- | --- | --- | --- | --- |
| `us_treasury_fiscal_data` (`pending` DB promo) | [API Docs](https://fiscaldata.treasury.gov/api-documentation/) | **U.S. Public Domain** | `₹0` | **Yes** (no API key, JSON/CSV/XML) | Verified live USD/INR Treasury Reporting Rates (`v1/accounting/od/rates_of_exchange`). Label clearly as periodic U.S. Treasury accounting reference rates (never market spot FX). Credit U.S. Dept. of the Treasury Fiscal Data. |
| `worldbank_open_data` (`pending` DB promo) | [Dataset Terms](https://www.worldbank.org/ext/en/legal/terms-conditions/datasets) | **CC BY 4.0** (with mediation/arbitration addendum) | `₹0` | **Yes** (incl. derived charts & tables) | Key-less API v2 (`api.worldbank.org/v2`). Explicitly exclude any dataset marked as non-CC third-party data; display World Bank Group attribution + CC BY 4.0 link. Note non-dataset WB pages remain non-commercial. |
| `fed` & `bls_schedule` (`approved`) | [Fed Disclaimer](https://www.federalreserve.gov/disclaimer.htm) / [BLS Link](https://www.bls.gov/bls/linksite.htm) | **U.S. Public Domain** | `₹0` | **Yes** (no AI inference) | Already approved for verified FOMC calendar dates, BLS macro release dates, and reviewed Fed monetary statements. Note `bls.ics` blocks default Python UAs (`403`); verify HTML schedules. |
| `ogd_eight_core_industries`, `ogd_msme_udyam`, `ogd_mandi_prices` (`pending` DB promo) | [Eight Core Industries](https://www.data.gov.in/catalog/eight-core-industries) / [Terms](https://www.data.gov.in/terms-of-use) | **GODL (NDSAP India)** | `₹0` | Conditional (per resource `license` field) | Eight Core Industries verified live (Updated `13/12/2026`, CDO `dk.sinha75@gov.in`). Ideal for ₹0 India industrial sector charts once owner promotes `ogd` resource display. |
| `theipolist` (`pending` review) | [Terms of Service](https://theipolist.in/terms-of-service) Sec 4 & [Editorial Policy](https://theipolist.in/editorial-policy) | **Custom Free Commercial Attribution Exception** | `₹0` | Conditional (`Fact` dataset only) | Section 4 explicitly permits citing & reusing `IPO facts and the IPO dataset (theipolist.in/ipo-data)` **including commercially** with mandatory credit `"The IPO List (theipolist.in)"` and link to the exact source page. **Rule:** Ingest ONLY `"Fact"` fields (cross-checked against SEBI/exchange), strip 100% of `"Estimate"` / unofficial GMP & opinion text, keep `pending` until owner signs off. |

### 2C. Direct Corporate Issuers, RTAs & Excluded `₹0` Traps

| Category / Registry Key | Verified Policy URL | Contact | Access Verdict | Verified Policy Reason |
| --- | --- | --- | --- | --- |
| **PSU GIGW Open:** `bhel_ir` (`pending`) | [BHEL Copyright Policy](https://www.bhel.com/copyright-policy) | Via [BHEL](https://www.bhel.com/) | **Candidate (no prior mail needed)** | Explicitly states material may be reproduced free of charge without requiring specific permission upon accurate, non-misleading reuse & prominent acknowledgement (excl. 3rd-party copyright). |
| **PSU GIGW Check:** `powergrid_ir` (`pending`) | [Hindi Policy](https://www.powergrid.in/copyright-policy) / [EN](https://www.powergrid.in/en/copyright-policy) | Via [POWERGRID](https://www.powergrid.in/) | **Pending verification** | Hindi page carries GIGW open permission text; verify English `/en/copyright-policy` main body before auto-syncing. |
| **PSU Permission-Required:** `gail_ir` (`pending`) | [GAIL Copyright Policy](https://www.gailonline.com/CopyrightPolicy.html) | Via GAIL Web Info | **Blocked until email reply** | Explicitly requires *"taking proper permission by sending a mail to us"* prior to reproducing website material. Proves PSUs cannot be treated uniformly without per-issuer checks. |
| **Private Issuers:** `infosys` (`denied`), `tcs`, `ril`, `hdfc_bank_ir`, `icici_bank_ir`, `wipro_ir`, `bajaj_finserv_ir` (`pending`) | Company Terms pages (see `source-registry.json`) | `investorcare@hdfc.com`, `IR@icici.bank.in`, `companysecretary@icicibank.com`, `investor.relations@wipro.com`, `investor.service@bajajfinserv.in` | **Outbound link only (`denied` / `pending`)** | Restrict usage to non-commercial personal viewing and bar automated extraction/public redistribution without prior written authorization. |
| **RTAs:** `issues`, `kfintech_rta` (`pending`) | [KFinTech Terms](https://www.kfintech.com/terms-of-use/) / [MUFG Intime](https://in.mpms.mufg.com/Initial_Offer/public-issues.html) | `einward.ris@kfintech.com`, `reachus@kfintech.com` | **Outbound allotment link only** | Strict prohibitions on scraping/IP copying; never proxy allotment queries or collect PAN/bank/DP credentials. |
| **Excluded Global APIs:** `fred_stlouisfed` (`denied`), `imf_data` (`pending`), `bis_data` (`pending`) | [FRED Legal](https://fred.stlouisfed.org/legal/) / [BIS Terms](https://www.bis.org/about/terms-conditions) | `copyright@imf.org` | **Rejected / Restricted** | FRED prohibits API caching/archiving, AI/ML/LLM usage, and commercial redistribution of 3rd-party series. IMF forbids commercial reuse/bulk harvesting/LLM training without prior written approval. BIS restricts commercial packaging without consent. |

---

## 3. Official Market Heatmap Widgets & `₹0` Compliance Verdict

**Confirmed Free Market Widgets With Commercial-Use Rights:** **`0` (None Confirmed).**  
Across all audited market widget providers (`TradingView`, `Finnhub`, `Investing.com`), zero third-party live/delayed market-quote or stock-heatmap widgets grant free commercial website or Android redistribution rights without a separate written/commercial agreement.

| Provider | Verified Policy / Doc URL | Free Commercial Web/Android Embed? | Indian Equities (NSE / BSE) | Explicit Policy Blockers |
| --- | --- | --- | --- | --- |
| **TradingView** (`denied`) | [Policies Sec 3](https://www.tradingview.com/policies/) & [Widget FAQ](https://www.tradingview.com/widget-docs/faq/data/) | **No** | NSE omitted in Asia-Pacific widgets; BSE EOD-only | Section 3 restricts platform & widgets to personal or internal business **display-only** use (*"we do not permit commercial usage of any of our services or APIs"*), bans non-display/AI/MCP client usage, and paid individual plans do not grant commercial widget rights. Commercial customization requires contacting TradingView ([FAQ General](https://www.tradingview.com/widget-docs/faq/general/)). |
| **Finnhub** (`denied`) | [Terms of Service](https://finnhub.io/terms-of-service) | **No** | N/A for free commercial | *"All plan listed on Finnhub website is strictly for personal use... can't be used by any business even internally without a written approval"* and bars data/derived redistribution. |
| **Investing.com (Fusion Media)** (`denied`) | [Webmaster Tools](https://www.investing.com/webmaster-tools/) & [Terms](https://www.investing.com/about-us/terms-and-conditions) | **No** | Requires agreement | Commercial/business display, caching, or redistribution prohibited without prior written Fusion Media consent (`tools@investing.com`). |

### Recommended `₹0` Heatmap Strategy (Zero Licensing Risk)
1. **Keep Indian stock price/heatmap TradingView widgets disabled publicly** (`MARKET_DATA_COMPLIANCE.md`).
2. **Do not mirror or embed uncontracted NSE/BSE live quote tickers.**
3. **Recommended compliant `₹0` alternative:** Once approved by the owner and coordinated with Codex in frontend planning, build self-rendered interactive treemaps/charts (e.g., open-source Apache-2.0 **Apache ECharts** or **TradingView Lightweight Charts** libraries containing zero bundled exchange data) powered exclusively by cleared `₹0` open macro/sector datasets:
   - **Indian Industrial Sector Heatmap:** OGD India *Index of Eight Core Industries* (Electricity, Steel, Refinery Products, Crude Oil, Coal, Cement, Natural Gas, Fertilizers — GODL, pending owner promotion).
   - **Global / India Macro Benchmarks:** World Bank Open Data API (`CC BY 4.0`) + U.S. Treasury Fiscal Data (`Public Domain`), carrying explicit dataset source labels and update timestamps.

---

## 4. Ready-to-Send Permission Request Emails

> **Before Sending:** Replace all bracketed placeholders (`[Your Name / Title]`, `[Legal Entity / Filing Desk India Details]`, `[Production Domain]`, `[Reply Email]`). Send from an official project/company email domain. Never begin ingesting restricted feeds until written reply is archived and approved in `SOURCE_PERMISSIONS.md`.

---

### Email 1 — Securities and Exchange Board of India (SEBI)

- **To:** `sebi@sebi.gov.in` (and submit mirror copy via [SEBI Contact Us Form](https://www.sebi.gov.in/contact-us.html) under *Corporation Finance Department / IT & Dissemination*)
- **Policy Reference:** `https://www.sebi.gov.in/website-policy.html`
- **Subject:** Request for Permission Under SEBI Website Policy for Factual Display & Outbound Referencing — Filing Desk India

```text
Dear SEBI Website Administration / Information Officer,

Greetings from Filing Desk India ([Production Domain]). We operate an educational and factual financial information platform for Indian investors ("Financial Markets. Simplified.") distributed via our public website and companion Android application.

In strict compliance with SEBI's Website Policy (https://www.sebi.gov.in/website-policy.html):

1. Notice of Direct Linking (Linking Policy Compliance):
   We hereby notify SEBI that Filing Desk India intends to include direct outbound hyperlinks to official SEBI circular, press release, and public-issue pages on https://www.sebi.gov.in/. In full compliance with your Linking Policy:
   - All SEBI links will open in a new browser window/tab;
   - SEBI pages will never be loaded inside iframes or frames; and
   - Every reference will carry prominent SEBI attribution and exact publication dates.

2. Permission Request for Limited Factual Metadata Reproduction (Copyright Policy Compliance):
   Pursuant to SEBI's Copyright Policy ("Material featured on this Website may be reproduced free of charge after taking proper permission by sending a mail to us"), we respectfully request written permission to:
   - Display concise, accurate, unchanged factual metadata on our website and mobile app strictly limited to document title, release/filing date, department/category, entity name, and direct official SEBI URL (for circulars, press releases, and public issue filing status);
   - Synchronize the official public RSS feed (https://www.sebi.gov.in/sebirss.xml) at a respectful rate complying with your published >= 60-minute TTL without bulk scraping or hosting mirrored PDFs; and
   - Guarantee zero derogatory or misleading framing, zero modification of regulatory intent, and clear exclusion of any third-party copyrighted content (including DRHP/RHP issuer sections unless independently permitted by the copyright holder).

For clarity, Filing Desk India does not feed SEBI publications into AI model training and does not offer automated buy/sell advice or grey-market commentary.

Kindly let us know if formal confirmation or any specific attribution wording is required from SEBI for our platform.

Warm regards,

[Your Full Name & Designation]
Filing Desk India ([Legal Entity / Domain Details])
[Reply Email] | [Phone Number]
```

---

### Email 2 — Reserve Bank of India (RBI)

- **To:** `helpdoc@rbi.org.in` (copy/submit via [RBI Contact Us](https://rbi.org.in/Scripts/ContactUs.aspx))
- **Policy Reference:** `https://www.rbi.org.in/Scripts/Disclaimer.aspx`
- **Subject:** Written Notice for Homepage Linking & Request for Permission to Deep-Link Internal Pages and Display Official RBI Press Notices — Filing Desk India

```text
Dear Reserve Bank of India Website / Communication Team,

Greetings from Filing Desk India ([Production Domain]). We operate an Indian financial information platform across our website and mobile application focused on factual economic and regulatory literacy.

Having carefully reviewed the RBI Disclaimer, Copyright Policy, and Hyper Linking Policy (https://www.rbi.org.in/Scripts/Disclaimer.aspx), we write to fulfill your written notice requirement and request explicit prior written permission for the following items:

1. Written Notice of Homepage Linking:
   As required by the RBI Hyper Linking Policy ("You may link to the Home Page of this Web Site, https://www.rbi.org.in upon notifying RBI in writing"), please treat this email as formal notice of our outbound link to https://www.rbi.org.in/.

2. Request for Prior Permission for Internal Page Hyper-Linking:
   Under the Hyper Linking Policy rule requiring a specific request and prior permission for hyper-linking to internal pages of rbi.org.in, we respectfully request written authorization to link users directly to official RBI internal press release and notification URLs (such as https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=...) and RBI Database on Indian Economy (https://data.rbi.org.in/) source pages solely as authoritative references. We confirm we will NEVER frame, cache, mirror, or disguise any RBI page.

3. Scope of Editorial Reproduction & Automated Polling:
   - Public Web & Android App Display: Accurate, unmodified reproduction of factual announcements (MPC resolutions, policy rates, auction calendars, regulatory circulars, and FX reserve weekly supplements) with explicit RBI attribution, release numbers, dates, and an express notice disclaiming any RBI endorsement, sponsorship, or affiliation.
   - Automated RSS Sync vs. AI Restrictions: We additionally request clarity on whether polite scheduled polling of the official RBI Press Releases RSS feed (https://www.rbi.org.in/pressreleases_rss.xml) is permitted for indexing factual titles/dates, without any AI rewriting or third-party copyrighted content redistribution.

We remain strictly bound by any conditions RBI specifies and have paused generic RBI public feed display until your confirmation is received.

Sincerely,

[Your Full Name & Designation]
Filing Desk India ([Legal Entity / Domain Details])
[Reply Email] | [Phone Number]
```

---

### Email 3 — National Stock Exchange of India (NSE / NDAL)

- **To:** `marketdata@nse.co.in`
- **Policy Reference:** `https://www.nseindia.com/`
- **Subject:** Inquiry Regarding Licensing / Startup Tier for Corporate Filings & Delayed Index Display — Filing Desk India

```text
Dear NSE Data & Analytics Services (NDAL) / Market Data Licensing Team,

I am writing on behalf of Filing Desk India ([Production Domain]), an educational financial intelligence website and Android application based in India focused on making public corporate disclosures and financial literacy accessible to retail investors.

We wish to inquire about formal licensing options, pricing structures, and any eligible startup, educational, or delayed-data tiers for the following strictly defined scopes:

1. Corporate Announcements & Corporate Actions Feed:
   - Scope: Receiving and publicly displaying official issuer corporate announcement headlines, board meeting dates, dividends/buybacks, corporate action dates, and original attachment reference links across our public web platform and mobile app (non-trading, zero brokerage execution, free public access to essential disclosures).
   - Clarifications requested: Whether automated polling of official NSE corporate disclosure feeds requires a paid NDAL corporate-data contract or if a specific vendor agreement covers web + Android display and metadata indexing (explicitly without AI model training or data resale).

2. Delayed EOD Market Statistics / Index Reference (Nifty 50 / Bank Nifty):
   - Scope: Display-only presentation (e.g., end-of-day close or 15+ minute delayed index summary) with mandatory NSE attribution and delay labels; zero algorithmic / non-display trading usage and zero redistribution to third-party API clients.

We strictly prohibit unauthorized scraping of nseindia.com and have withheld all NSE corporate and market widgets pending formal NDAL guidance and contract terms. Kindly share the appropriate application form and fee schedule (or confirm if any low-cost / EOD delayed informational tier exists).

Best regards,

[Your Full Name & Designation]
Filing Desk India ([Legal Entity / Domain Details])
[Reply Email] | [Phone Number]
```

---

### Email 4 — BSE Limited (Market Data Sales)

- **To:** `datafeed.sales@bseindia.com` (CC `datafeed@bseindia.com` for technical specs; portal `https://marketdata.bseindia.com/`)
- **Policy Reference:** `https://marketdata.bseindia.com/`
- **Subject:** Licensing Inquiry: Corporate Announcements Metadata & Delayed/EOD SENSEX Display — Filing Desk India

```text
Dear BSE Market Data Sales Team,

Greetings from Filing Desk India ([Production Domain]), an India-focused educational and factual financial intelligence web and Android platform.

Following our review of BSE Market Data Services (https://marketdata.bseindia.com/), we are writing to formally inquire about licensing requirements, fee structures, and available EOD/delayed tiers for:

1. Corporate Data / Disclosures (Web & Android Redistribution):
   - Official BSE corporate announcement titles, filing timestamps, categories (results, dividends, buybacks, board meetings), and direct BSE attachment/source links, displayed publicly to retail investors free of charge.
   - Clarifications requested: Permissible automated feed delivery mechanisms under BSE's formal data-feed contract, permitted metadata caching duration, and restrictions regarding AI processing.

2. BSE Market Data / SENSEX EOD or Delayed Reference Display:
   - Informational display of end-of-day or delayed SENSEX/sector values with clear BSE branding and delay notices, with zero algorithmic/non-display use or downstream third-party API redistribution.

Please share your standard Vendor / Information Dissemination agreement overview, pricing tiers (including any startup or EOD-only tiers), and onboarding documentation. We do not access automated `api.bseindia.com` endpoints without an active BSE agreement.

Sincerely,

[Your Full Name & Designation]
Filing Desk India ([Legal Entity / Domain Details])
[Reply Email] | [Phone Number]
```

---

### Email 5 — TradingView (Commercial Widget Agreement)

- **To:** `legal@tradingview.com` AND submit via TradingView's Widget Commercial Contact Form linked from `https://www.tradingview.com/widget-docs/faq/general/`
- **Policy Reference:** `https://www.tradingview.com/policies/` (Section 3) & `https://www.tradingview.com/widget-docs/faq/data/`
- **Subject:** Commercial Website & Android WebView Financial Widget Agreement Inquiry — Filing Desk India

```text
Dear TradingView Legal & Business Partnerships Team,

Greetings from Filing Desk India ([Production Domain]), a financial education and corporate-intelligence website and Android application serving retail users in India.

In careful compliance with TradingView's Terms of Service Section 3 (https://www.tradingview.com/policies/) — which restricts free/standard platform widgets to personal or internal business use and requires a separate agreement for commercial usage — we have disabled public TradingView embeds until proper commercial authorization is in place.

We would appreciate details on executing a commercial Widget License / Partner Agreement covering:
1. Eligible embeddable widgets (Market Overview, Ticker Tape, Heatmap, and Symbol Chart) on a commercial web application (with future ad-supported / membership tiers) and an Android WebView client.
2. Retention of full, unmodified TradingView attribution, branding, and links under Section 4 and Widget FAQ guidelines.
3. Compliance with underlying Exchange / Data Provider entitlements for Indian indices and global benchmarks (noting BSE EOD/delayed rules and Asia-Pacific coverage restrictions in your Data FAQ).
4. Zero non-display usage, zero data scraping, zero redistribution, and zero AI/MCP connection to TradingView feeds.

Please share pricing tiers or commercial onboarding terms (including any standard free/attributed commercial embed program terms, if offered under written contract).

Thank you,

[Your Full Name & Designation]
Filing Desk India ([Legal Entity / Domain Details])
[Reply Email] | [Phone Number]
```

---

### Email 6 — Reusable Direct Issuer / PSU Copyright Clearance Template

*Use for `GAIL India` (`CopyrightPolicy.html` requires sending mail), `HDFC Bank` (`investorcare@hdfc.com`, `shareholder.grievances@hdfc.bank`), `ICICI Bank` (`IR@icici.bank.in`, `companysecretary@icicibank.com`), `Wipro` (`investor.relations@wipro.com`), `Bajaj Finserv` (`investor.service@bajajfinserv.in`), `TCS`, `Infosys`, and `Reliance Industries`.*

- **Subject:** Request for Permission to Cite & Index Official Investor Relations Press Releases — Filing Desk India

```text
Dear [Company Name] Investor Relations / Corporate Communications Team,

Greetings from Filing Desk India ([Production Domain]), a financial intelligence platform focused on presenting verified, unaltered corporate facts to retail shareholders in India.

We write to request written authorization to include factual metadata and concise, accurate citations of your official Investor Relations announcements and regulatory disclosures on our public website and Android application:

1. Scope of Requested Use:
   - Headline, announcement category, release date/timestamp, concise non-misleading factual summary (without copying full copyright creative copy or third-party research reports), and a prominent direct hyperlink back to your official Investor Relations release URL.
   - Zero alteration of financial results, zero promotional implication or endorsement, zero AI training on your documents, and zero resale of standalone data feeds.

2. Attribution Commitment:
   Every item will visibly cite "[Company Name] Investor Relations" with the exact publication timestamp and original source link.

Should you grant consent (or specify permitted RSS/press-release syndication guidelines or attribution wording), we will reflect the updated approval immediately across our source registry. Until then, we reference your IR portal solely via basic outbound links.

Warm regards,

[Your Full Name & Designation]
Filing Desk India ([Legal Entity / Domain Details])
[Reply Email] | [Phone Number]
```
