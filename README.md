# Filing Desk India

**Financial Markets. Simplified.**

A responsive financial news and IPO research website with a shared Supabase backend, original editorial dashboard design, public research pages, financial calculators, account tools and a protected publishing workspace.

## Run locally

Use Node 24 LTS and npm 11.

```sh
npm ci
cp .env.example apps/web/.env.local
npm run dev
```

Open http://localhost:3000. To view the labelled demonstration, set `FILING_DESK_DEMO=true` in the web environment file and restart the development server. That flag is honored only in development. Production leaves unconfigured financial data unavailable.

Supabase is optional for browsing public interfaces and calculators. Account synchronization, publishing, verified financial records and administration require the database and auth setup in [DEPLOYMENT.md](DEPLOYMENT.md).

## Website features

- Responsive homepage with light and dark modes, search, news, IPOs, filings and a calendar.
- Searchable news and company disclosures with source links, original summaries and IST times.
- IPO issue research, documents, risks, strengths, financial fields and verified subscription observations.
- Monthly, weekly and daily calendar views, region and importance filters, Google Calendar links and downloadable reminders.
- Ten calculators with validated inputs and explicit assumptions.
- Email and optional Google authentication, saved articles, tracked IPOs, company watchlists, preferences and account deletion.
- Protected editorial forms, draft/review/publish/retract states, revision history, source permissions, schedule configuration, editable social drafts, prices and expense tracking.
- Versioned public API, SEO metadata, robots, sitemap and an independent scheduler adapter.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

When using an existing compatible Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its executable path. Browser tests start a separate server on port 3100.

## Project structure

| Directory         | Purpose                                                        |
| ----------------- | -------------------------------------------------------------- |
| `apps/web`        | Next.js App Router website and server endpoints                |
| `packages/shared` | Domain types, API client and calculator logic                  |
| `supabase`        | PostgreSQL migration, local configuration and SQL access tests |
| `apps/scheduler`  | Cloudflare scheduled worker adapter                            |
| `tests`           | Desktop and mobile browser tests                               |

The restored Cloud environment did not contain the previous project directory. This revision was rebuilt from the saved project brief and the approved design. Its checks are recorded in [ROADMAP.md](ROADMAP.md).

## Configuration still required

Hosted Supabase, Google OAuth, authorized financial providers, notification delivery, payments, advertising, AI processing and production deployment require configuration and verification. Android remains a separate planned phase. Review [DATA_SOURCES.md](DATA_SOURCES.md), [COMPLIANCE.md](COMPLIANCE.md), [COST_ESTIMATE.md](COST_ESTIMATE.md) and [ARCHITECTURE.md](ARCHITECTURE.md) before release.

## Save or restore a local copy

The project files are stored locally in the execution workspace. Create an independent source archive with Python 3.

```sh
python scripts/package-source.py ../filing-desk-india-source.zip
```

Extract the ZIP on your computer, open the `filing-desk-india` folder, then follow the local setup instructions above. The archive excludes credentials, installed dependencies and generated build output. In the development preview, the footer's **Download project files** link serves the prepared ZIP when the source archive path is configured.
