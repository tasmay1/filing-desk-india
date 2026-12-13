# Filing Desk India — Shared Design System (`DESIGN_SYSTEM.md`)

**Brand:** Filing Desk India  
**Tagline:** *Financial Markets. Simplified.*  
**Platform Scope:** Web (`apps/web`) & Native Android reference (`apps/android`, maintained by Codex)  
**Visual Direction:** Institutional financial terminal clarity (inspired by Bloomberg, TradingView, Screener, Trendlyne, and Moneycontrol) with restrained emerald accents, crisp hairlines, high legibility, and zero visual noise.

---

## 1. Brand Identity & Logo Rules

- **Wordmark:** `Filing Desk` + `INDIA` sub-label with horizontal hairline accent.
- **Logo Glyph:** Three ascending vertical bevelled bars (`#00E676` / `#007A4D` accent foreground slice on bar 3). Preserved in `apps/web/components/header.tsx` (`Brand`) and `apps/web/app/icon.svg`.
- **Proprietary Guardrail:** Never copy third-party logos, proprietary icons, or copyrighted colour lockups.

---

## 2. Colour Tokens

All semantic tokens map cleanly between Web CSS custom properties (`:root` / `:root[data-theme="dark"]`) and Android Jetpack Compose `MaterialTheme` / `ColorScheme` tokens (exported programmatically in `packages/shared/src/tokens.ts`).

### 2.1 Dark Theme (`data-theme="dark"`)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-main` | `#080D12` | Primary terminal canvas |
| `--bg-secondary` | `#101820` | Header, ticker strip, rail surfaces, table headers |
| `--bg-card` | `#141E27` | Cards, panels, modals, command palette |
| `--bg-hover` | `#1B2933` | Row hover, interactive pill hover, focused row |
| `--border` | `#26343F` | 1px hairlines, table dividers, card borders |
| `--accent-primary` | `#00E676` | Primary emerald green actions, active tabs, live dots |
| `--accent-secondary` | `#00B86B` | Secondary emerald green hover/pressed states |
| `--accent-soft` | `rgba(0, 230, 118, 0.12)` | Subtle emerald tint for active pills & badges |
| `--text-primary` | `#F5F7FA` | Headlines, primary financial values |
| `--text-secondary` | `#94A3B8` | Metadata, timestamps, axis labels, helper text |
| `--market-up` | `#00D775` | Positive price movement, gains, bullish indicators |
| `--market-up-bg` | `rgba(0, 215, 117, 0.14)` | Positive pill background |
| `--market-down` | `#FF4D57` | Negative price movement, losses, breaking alerts |
| `--market-down-bg` | `rgba(255, 77, 87, 0.14)` | Negative / breaking pill background |
| `--warning` | `#F5B942` | Tentative dates, stale-data warnings, medium impact |
| `--warning-bg` | `rgba(245, 185, 66, 0.14)` | Warning pill background |
| `--info` | `#60A5FA` | Upcoming milestones, neutral informational badges |
| `--info-bg` | `rgba(96, 165, 250, 0.14)` | Informational badge tint |

### 2.2 Light Theme (`data-theme="light"`)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-main` | `#F3F6F8` | Primary light workspace canvas |
| `--bg-secondary` | `#E9EFF4` | Sub-headers, table headers, subtle containers |
| `--bg-card` | `#FFFFFF` | Cards, panels, modals |
| `--bg-hover` | `#EEF3F7` | Hover background for rows and buttons |
| `--border` | `#DCE4EA` | 1px hairlines and dividers |
| `--accent-primary` | `#007A4D` | Primary accessible emerald action & active border |
| `--accent-secondary` | `#00613D` | Hover/active state for primary buttons |
| `--accent-soft` | `#E6F4EE` | Soft tint for active pills & subtle highlights |
| `--text-primary` | `#101820` | Primary body copy, table numbers, headings |
| `--text-secondary` | `#526475` | Captions, metadata, timestamps |
| `--market-up` | `#007A4D` | Positive movement (WCAG AA compliant on `#FFFFFF`) |
| `--market-up-bg` | `#E6F4EE` | Positive pill tint |
| `--market-down` | `#C92A35` | Negative movement (WCAG AA compliant on `#FFFFFF`) |
| `--market-down-bg` | `#FDECEC` | Negative pill tint |
| `--warning` | `#9A5B00` | Tentative / warning text |
| `--warning-bg` | `#FEF4E0` | Warning pill tint |
| `--info` | `#1D4ED8` | Upcoming / informational text |
| `--info-bg` | `#EFF6FF` | Informational pill tint |

---

## 3. Typography & Numeric Precision

- **UI Sans Font:** `Geist Sans` / `Inter` / system geometric sans (`var(--font-geist-sans), "Inter", -apple-system, BlinkMacSystemFont, sans-serif`).
- **Editorial Display / Long-form Reading Font:** `Source Serif 4` (`var(--serif)`) reserved for article titles and long-form reading headlines where editorial gravitas helps readability.
- **Monospace / Financial Numerals:** `Geist Mono` (`var(--font-geist-mono), ui-monospace, monospace`) for timestamps, exchange symbols, and compact ticker quotes.
- **Tabular Figures (Mandatory):** `font-variant-numeric: tabular-nums;` applied globally to tables, ticker values, calculators, IPO numbers, and price deltas so columns align vertically.

### Type Scale

| Role | Size (Desktop / Mobile) | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- |
| Terminal Hero Headline | `32–42px` / `24–30px` | `600` | `1.12` | `-0.03em` |
| Section H1 | `28–36px` / `24–28px` | `650` | `1.14` | `-0.03em` |
| Panel Header H2 | `15–16px` | `680` | `1.3` | `-0.02em` |
| Table / Row Primary | `13–14px` | `600` | `1.4` | `-0.01em` |
| Body / Summary | `13–14px` | `450` | `1.55` | `0` |
| Metadata / Timestamp / Pill | `11–12px` | `550–650` | `1.35` | `+0.02em` |
| Micro Label (Uppercase) | `10px` | `700` | `1.2` | `+0.06em` |

---

## 4. Density Modes & Spacing Scale

Two user-selectable density modes persist in `localStorage` (`desk-density: "comfortable" | "compact"`, reflected on `<html data-density="...">`) and map to Android spacing presets:

| Token | Comfortable (Default) | Compact |
| :--- | :--- | :--- |
| `--space-panel-pad` | `18px` | `12px` |
| `--space-panel-head-h` | `48px` | `40px` |
| `--space-row-pad-y` | `10px` | `7px` |
| `--space-grid-gap` | `16px` | `12px` |
| `--space-table-cell-y` | `10px` | `6px` |
| `--space-table-cell-x` | `12px` | `10px` |

### Corner Radii & Elevation
- **Radii:** `--radius-sm: 6px` (pills, tags, badges), `--radius-md: 8px` (buttons, inputs, controls), `--radius-lg: 10px` (terminal cards, tables), `--radius-xl: 12px` (hero, dialogs, command palette).
- **Borders & Shadows:** Hairline `1px solid var(--border)` is the primary boundary. Shadows remain subtle (`0 4px 16px rgba(0, 0, 0, 0.18)` in dark; `0 2px 8px rgba(16, 24, 32, 0.05)` in light). Avoid neon glows.

---

## 5. Layout Grids & Responsive Breakpoints

- **Container Max Width:** `1440px` (`width: min(100% - 40px, 1440px)` on desktop; `100% - 24px` on mobile).
- **Breakpoints:**
  - `>= 1200px` (Desktop Terminal): 12-column grid (`grid-template-columns: repeat(12, minmax(0, 1fr))`), arranged as a 3-column financial workspace (`col-span-5` + `col-span-4` + `col-span-3`, or `col-span-4` × 3 for secondary intelligence modules).
  - `768px – 1199px` (Tablet): 2-column grid (`repeat(2, minmax(0, 1fr))`).
  - `< 768px` (Mobile, tested at `360px` & `390px`): Single-column vertical stack with horizontally swipeable filter strips and market cards (`scroll-snap-type: x proximity`), zero page-level horizontal overflow.

---

## 6. Navigation Architecture

1. **Sticky Primary Top Bar (`56px` height):**
   - Left: Brand logo + tagline/terminal status pill.
   - Center (Desktop `>= 1080px`): Primary nav links (`Home`, `Markets`, `News`, `IPOs`, `Filings`, `Calendar`, `My Desk`, `Tools` dropdown).
   - Right: Global Search (`Ctrl+K` / `Cmd+K` / `/`), Updates Centre Bell (with unread badge), Theme & Density Menu (`Light`, `Dark`, `System`, `Compact`, `Comfortable`), Profile Menu, and `Go Pro` CTA.
2. **Secondary Quick-Access Bar (Desktop sub-rail / Tools menu):**
   - `Filing Radar`, `Company Intelligence`, `Research`, `Calculators`, `Valuation Lab`, `Financial Dictionary`, `Portfolio`, `Watchlist`, `Settings`.
3. **Mobile Navigation:**
   - Top header menu drawer (`<= 1080px`) with grouped primary + secondary links.
   - Fixed Bottom Navigation Bar (`<= 740px`, `60px` + safe-area inset): `Home`, `Markets`, `News`, `IPOs`, `My Desk`.

---

## 7. Core Reusable Components

- **Market Ticker Strip:** Horizontal snap-scrolling strip (`min-height: 54px`) showing symbol, price, % change, sparkline, IST timestamp, and delay/demo badge. Only populated from authorised/demo quotes.
- **Terminal Panel (`Panel` / `.panel`):** `1px solid var(--border)`, `var(--bg-card)`, `border-radius: 10px`, crisp `PanelHeader` with icon, title, optional status badge, and `View all →` action.
- **Financial Table (`.table-scroll` + `.table`):** Sticky `thead`, `tabular-nums`, compact cell padding, right-aligned numeric columns, sortable column headers (`aria-sort`), horizontal scroll on mobile.
- **Trust & Verification Drawer (`SourceTrustBar` & `VerificationDrawer`):**
  - Displays `Original Source`, `Published (IST)`, `Last Verified (IST)`, `Last Material Update`, `Freshness / Stale-data notice`, `Official Document Link`, and `Correction History`.
  - **Rule:** `Verified` badge renders **only** when `verified_at` is present on an authentic non-demo record.
- **Status Badges:**
  - `LIVE` / `OPEN`: Emerald dot + `--market-up` text on `--market-up-bg`
  - `VERIFIED`: Shield/Check + `--accent-primary`
  - `DEMO` / `ILLUSTRATIVE`: `--warning` tint (dev-only)
  - `DELAYED` / `TENTATIVE` / `STALE`: `--warning` tint
  - `BREAKING` / `HIGH`: `--market-down` tint
  - `UNAVAILABLE`: Neutral muted border pill

---

## 8. Charts & Data Visualisation

- **SVG Area / Line / Sparkline Charts:** Responsive `viewBox`, `vectorEffect="non-scaling-stroke"`, keyboard-accessible slider scrubbing (`role="slider"`, `ArrowLeft`/`ArrowRight`/`Home`/`End`), pointer hover tooltip, explicit high/low range summary.
- **Sector / Heatmap Tiles:** Proportional grid tiles coloured on `--market-up` / `--market-down` intensity scale when authorised sector breadth data is present; otherwise collapsed or clearly labelled unavailable.
- **No Fabricated Live Figures:** Charts never render invented real-time prices in production.

---

## 9. Accessibility & Performance Standards

- **Contrast:** Minimum 4.5:1 for normal text and 3:1 for large text/icons in both Dark (`#F5F7FA` on `#141E27`) and Light (`#101820` on `#FFFFFF`).
- **Focus Indicators:** `2px solid var(--accent-primary)` with `outline-offset: 2px` on `:focus-visible`.
- **Touch Targets:** Minimum `36×36px` (`40×40px` on mobile) for icon buttons and bottom-nav items.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables non-essential transitions and pulse animations.
- **Performance:** Zero external web-font CDNs (all fonts self-hosted), zero client bloat, CSS-driven layout switching, and lightweight skeleton placeholders.

---

## 10. Implemented Web Component References (`apps/web`)

- **CSS Tokens & Stylesheets:** `apps/web/app/globals.css`, `apps/web/app/terminal.css`, `packages/shared/src/tokens.ts`
- **Navigation & Command Palette:** `apps/web/components/header.tsx`, `apps/web/components/terminal/display-controls.tsx`, `apps/web/components/terminal/back-to-top.tsx`
- **Terminal Panels & Tables:** `apps/web/components/terminal/panel.tsx`, `apps/web/components/terminal/financial-table.tsx`, `apps/web/components/terminal/status-badge.tsx`
- **Trust & Verification Drawer:** `apps/web/components/terminal/verification-drawer.tsx`
- **Homepage Dashboard Widgets:** `apps/web/app/page.tsx`, `apps/web/components/terminal/home-widgets.tsx`
- **IPO & Filing Modules:** `apps/web/components/issues.tsx`, `apps/web/components/ipo-detail-overview.tsx`, `apps/web/components/terminal/ipo-applications.tsx`, `apps/web/components/desks.tsx`
- **Calculators, Dictionary & Portfolio:** `apps/web/components/terminal/calculator-suite.tsx`, `apps/web/components/terminal/dictionary-client.tsx`, `apps/web/components/terminal/portfolio-tracker.tsx`
