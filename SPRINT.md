# Public beta sprint · 12 December 2026

Baseline 375b2c5, deployed application d83e943. Reviewed all 138 tracked files including nested package instructions and the release checklist. The baseline has a Supabase-backed editor, private drafts, RLS and admin MFA, an invitation guard, disabled ingestion, a Cloudflare timer, ten calculators, day/week/month calendars, filings, personal lists, SEO markup, dormant Gemini and payment adapters, and disabled indexing. Preserve the navy and teal presentation.

## Priorities

1. Keep public browsing independent from account access. Verify the hosted data permissions, delivery costs, source rights and beta release controls.
2. Deliver usable tools independent of pricing licences, with correct formulas, source-grounded research, company filters, correction and notification workflows, PWA installation and safe offline behavior.
3. Add attributable calendar records and narrowly scoped ingestion only after checking provider authority. Preserve dates without inventing announcement times. Keep restricted embeds and licensed data disabled.
4. Run database, restore, auth, unit, browser, security, build and deployment tests. Publish the reviewed revision on the existing beta and verify it in fresh browsers. Record evidence and deferred dependencies.

## Delivery by module

| Area | Built on the existing product | Limits and next approval |
| --- | --- | --- |
| News | Company, sector, breaking and category filters. Existing permission registry, content editor, timestamps, lease, hash deduplication, failed run history, exponential backoff and corrections. Board adapter limits the beta to title, link and release time from one monetary policy RSS endpoint. The stored summary starts as the title. A short memory cache serves identical retry reads. | Private drafts only. An editor must write the headline and explanation, verify the primary document, check rights and mark it published. Gemini remains off with zero budget. |
| Markets | Ten attributed, opt-in TradingView templates with an isolated frame, market labels and fallback. See the [symbol and terms review](SOURCE_PERMISSIONS.md). | Code is restricted to protected staging with individual widget and symbol allowlists. Commercial rights, symbol availability inside embeds, timing and frame compatibility still need sign-off. No stock recommendations or public quotes. |
| IPOs | Existing segment, stage, offer breakdown, lot estimator, registrar links, risk, prospectus, comparisons and subscription schema. Added four calendar milestones, page references and an admin-only listing table. | No invented records, live GMP, order advice, listing feed or subscriptions. Supply verified DRHP or RHP and rights to the reported figures. |
| Filings | Eleven disclosure categories, company filters, filing links and dated page references. | Company and exchange authorizations still needed. |
| Calendar | Week, month and day views, region, event type and importance filters, IST times, date-only exports, attributed schedules, and an upcoming-events panel on the homepage while the news queue is empty. | Static schedule entries require rechecking. Indian monetary, macro, budget, exchange holiday and results dates await verified sources. |
| Readers | Existing accounts, theme, bookmarks, follow lists and search. Added a watchlist briefing for today in IST, alert preferences, newsletter interest and feedback drafts. | Invitation only. Alerts appear on the page. No outbound newsletter or push delivery. Feedback opens the visitor’s mail app and needs a manual send. |
| Calculators | Twelve tools including total return with income and an inflation-adjusted retirement corpus. Interactive chart inspection and formulas. | Results depend on user assumptions. Tax, fees and investment outcomes require separate review. |
| Document research | Local term matching across approved excerpts, editorial definitions, published reporting, calendar and offer details. Metric comparisons require matching unit, period and basis. A recommendation filter returns guidance to search for facts. | Search is extractive. No PDF ingestion or generative answers. Twenty queries per page load is a local UI limit. No data leaves the browser for AI. |
| PWA and Android | Install prompts, Android/desktop manifest, icons and fallback. Only three icons and the offline notice enter Cache Storage. Added an optional Android Custom Tabs launcher. | Real-device install and launcher build pending. Cloud environment lacks the Android SDK and Gradle. No Play upload. |
| SEO and sharing | Existing canonical URLs, structured article data, native sharing and conditional sitemap. Added site and IPO social preview metadata and locally generated PNG news cards for verified, unsponsored stories. | Indexing stays off. No posts or advertising trackers. Owner social handles and verified Search Console property needed. |
| Monetization | Staging feature model for ad slots, ad-free, Pro, advanced alerts and research. Existing signed Razorpay sandbox paths remain off. | Preview flags cannot grant paid access. No live transactions, ads, AI requests or subscriptions. |
| Security | Preserved RLS, private jobs, MFA, request limits, scheduler authentication and audit history. Added local restore tests for the new grants and browser checks on caching. | Encrypted hosted backups and restore drills, verified mailbox, provider limits and a production security review remain outstanding. |

## Editorial data entry

Attach a JSON array in the IPO or filing editor. Each row contains a document type (`DRHP`, `RHP` or `filing`), a positive PDF page number, a short topic and a checked excerpt. Only use content cleared for republication. The corresponding document URL is required. An optional `metric` object contains the five strings `name`, `period`, `unit`, `basis` and `value`. Enter the reported decimal as a string without separators. Keep consolidated and standalone figures separate. Use consistent reporting periods and currency scale. An editor must confirm the source and verification time. Comparisons reproduce the values without estimating missing fields.

Check the publisher's latest announcement before using a schedule. The [calendar](https://web-staging-0695b24d.up.railway.app/calendar) uses India time. Tentative FOMC dates represent each day of a meeting. They carry no inferred announcement time. The BLS entries are converted from America/New_York.
