# Gemini Frontend → Codex Backend & Android Handoff (`GEMINI_HANDOFF.md`)

**Branch:** `gemini/frontend`  
**Owner (Frontend):** Gemini  
**Owner (Backend / Supabase / Android / Integration / Deploy):** OpenAI Codex

Per project boundaries, Gemini did **not** modify Supabase migrations, RLS policies, auth infrastructure, API route implementations, Railway configuration, Cloudflare scheduler workers, or `apps/android` source files. Below are the precise backend contracts needed to turn browser-local features into authenticated, cross-device capabilities.

---

## 1. My IPO Applications Persistence
- **Feature name:** My IPO Applications Tracker
- **Required endpoint / contract:** `GET / POST / PATCH / DELETE /api/v1/my-desk/ipo-applications` (or Supabase RLS table `ipo_applications` accessed via authenticated Server Actions in `apps/web/app/account/actions.ts`).
- **Request parameters / payload:** `{ ipo_id?: string, company_name: string, lots: number, lot_size: number, offer_price: number, status: 'applied' | 'allotted' | 'not_allotted' | 'listed', listing_price?: number }`
- **Expected response schema:** Array of `{ id, user_id, ipo_id, company_name, lots, lot_size, offer_price, status, listing_price, updated_at }`
- **Authentication:** Required (`auth.uid() = user_id` RLS). Never accept PAN, bank, UPI, or broker credentials.
- **Error-handling expectations:** `401` unauthenticated, `400` validation error (non-integer lots, negative price), `503` service unavailable.
- **Related frontend files:** `apps/web/components/terminal/ipo-applications.tsx`
- **Acceptance criteria:** Authenticated users see synced IPO applications across Web & Android; demo/logged-out state gracefully falls back to browser storage.
- **Priority:** P1
- **Existing functionality to reuse:** `tracked_ipos` table & `personalAction` pattern in `apps/web/app/account/actions.ts`.

---

## 2. Portfolio Tracker Persistence
- **Feature name:** Manual Portfolio Tracker
- **Required endpoint / contract:** Authenticated Supabase tables `portfolio_holdings` & `portfolio_transactions` (or `/api/v1/portfolio` REST contract for Android + Web).
- **Request parameters / payload:** `{ symbol: string, company_name: string, sector: string, quantity: number, buy_price: number, current_price_manual: number, realised_pnl: number, dividends: number }`
- **Expected response schema:** `{ holdings: Holding[], transactions: Transaction[] }`
- **Authentication:** Strict user-scoped RLS (`auth.uid() = user_id`).
- **Error-handling expectations:** Reject negative quantities/prices; `401` if unauthenticated.
- **Related frontend files:** `apps/web/components/terminal/portfolio-tracker.tsx`, `apps/web/app/portfolio/page.tsx`
- **Acceptance criteria:** Manual holdings, CSV export, and transactions persist across devices without broker execution or credentials.
- **Priority:** P3
- **Existing functionality to reuse:** `watchlist_items` RLS & `account()` helper in `apps/web/lib/auth.ts`.

---

## 3. My Desk Preferences, Reminders, Company Notes & Since-Last-Visit Sync
- **Feature name:** My Desk Personalisation & Cross-Device State
- **Required endpoint / contract:** Extend `profiles.preferences` JSONB or add `user_notes` / `user_reminders` tables:
  - `desk_layout`: ordered widget IDs (`string[]`)
  - `display_prefs`: `{ theme: 'light'|'dark'|'system', density: 'comfortable'|'compact' }`
  - `last_seen_at`: ISO timestamp for "Since Your Last Visit" delta counts
  - `company_notes`: `{ [companyKey]: { text, updated_at } }`
  - `reminders`: `{ id, text, due_date }[]`
  - `read_update_ids`: `string[]` (Updates Centre read status)
- **Authentication:** Authenticated user only; fail closed if unconfigured.
- **Related frontend files:** `apps/web/components/terminal/my-desk-client.tsx`, `apps/web/components/terminal/company-intel.tsx`, `apps/web/components/terminal/updates-centre.tsx`, `apps/web/components/terminal/home-widgets.tsx`
- **Acceptance criteria:** Web and Android share identical last-seen timestamps, reminders, and company notes.
- **Priority:** P2
- **Existing functionality to reuse:** `profiles.preferences` and `apps/web/lib/digest.ts`.

---

## 4. NSE/BSE Market Breadth, Sector Performance & Most Active Stocks
- **Feature name:** Authorised Market Breadth, Sector Heatmap & Volume Leaders
- **Required endpoint / contract:** Extend `/api/v1/desk` or add `/api/v1/markets/breadth` returning:
  - `breadth`: `{ advancing: number, declining: number, unchanged: number, observed_at: string, source: Source }`
  - `sectors`: `{ name: string, change_percent: string, observed_at: string }[]`
  - `most_active`: `{ symbol: string, display_name: string, price: string, change_percent: string, volume?: number, turnover_crore?: number, frequency: string, observed_at: string }[]`
- **Authentication:** Public read-only (anonymous RLS / public endpoint), gated by licensed source approval.
- **Error-handling expectations:** Return empty arrays / `unavailable` state when unlicensed; never emit fabricated numbers.
- **Related frontend files:** `apps/web/app/page.tsx`, `apps/web/components/terminal/home-widgets.tsx`
- **Acceptance criteria:** Homepage `Most Active Stocks` and `Market Breadth` panels automatically hydrate once Codex enables authorised feeds.
- **Priority:** P1
- **Existing functionality to reuse:** `market_quotes` normalisation and `seriesFor()` in `apps/web/lib/markets.ts`.

---

## 5. Company Intelligence Fundamentals Endpoint
- **Feature name:** Listed Company Fundamentals & Corporate Actions
- **Required endpoint / contract:** `GET /api/v1/companies/[slug]` returning verified issuer profile, BSE/NSE symbol, ISIN, sector, financial statements (Revenue, PAT, Debt, ROE, ROCE by FY), and investor-relations URL.
- **Authentication:** Public read-only from verified sources only.
- **Related frontend files:** `apps/web/app/companies/[name]/page.tsx`, `apps/web/lib/companies.ts`
- **Acceptance criteria:** Company Intelligence pages display verified financial tables even for listed companies without an active IPO record in `ipos`.
- **Priority:** P2
- **Existing functionality to reuse:** `companies()` resolver in `apps/web/lib/companies.ts`.

---

## 6. Sitemap & Search Indexing Pagination
- **Feature name:** Scalable Sitemap & Server Search
- **Required endpoint / contract:** As published articles, filings, and company pages grow beyond 250–500 rows, add paginated sitemap index routes (`sitemap/[id].xml`) and optional Postgres full-text search RPC for Global Search (`Ctrl+K`).
- **Related frontend files:** `apps/web/app/sitemap.ts`, `apps/web/components/header.tsx`, `apps/web/components/shell.tsx`
- **Priority:** P4
