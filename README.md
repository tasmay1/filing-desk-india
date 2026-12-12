# Filing Desk India

[Current sprint report](SPRINT.md) · [Launch checklist](PRODUCTION_CHECKLIST.md) · [Beta](https://web-staging-0695b24d.up.railway.app)

**Financial Markets. Simplified.**

For the current [public beta](PUBLIC_BETA.md), start with [Production checklist](PRODUCTION_CHECKLIST.md), [Deployment](DEPLOYMENT.md), [Source permissions](SOURCE_PERMISSIONS.md) and [Market data](MARKET_DATA_PROVIDERS.md).

A responsive financial news and IPO research website with a shared Supabase backend, original editorial dashboard design, public research pages, financial calculators, account tools and a protected publishing workspace.

## Run locally

Use Node 24 LTS and npm 11. For a local demonstration with fictional records and browser-only saves, extract the archive and open a terminal in its `filing-desk-india` folder.

```sh
npm ci
npm run demo
```

Visit http://127.0.0.1:3000 and stop the server with Ctrl+C. This command binds to your computer only and disables Supabase and collection for the demo process.

For development with your own configuration, use the following commands.

```sh
npm ci
cp .env.example apps/web/.env.local
npm run dev
```

Open http://localhost:3000. To view the labelled demonstration, set `FILING_DESK_DEMO=true` in the web environment file and restart the development server. That flag is honored only in development. Production leaves unconfigured financial data unavailable.

Supabase is optional for browsing public interfaces and calculators. Account synchronization, publishing, verified financial records and administration require the database and auth setup in [DEPLOYMENT.md](DEPLOYMENT.md).

## Website features

- Responsive editorial homepage with a user-controlled lead carousel, direct story saves, mobile navigation, light and dark modes, and global search with Ctrl/Cmd + K.
- Linked market prices and interactive, keyboard-accessible history charts with source, observation times, frequency, range highs and lows.
- Compare up to three IPOs, review issue financials, open the lot calculator with price and shares prefilled, or jump to company disclosures.
- Follow symbols from a filing detail page to see recent matching disclosures in the watchlist. Choose topics in the profile and select My interests on Live News.
- Searchable news and company disclosures with source links, original summaries and IST times.
- IPO issue research, documents, risks, strengths, financial fields and verified subscription observations.
- Monthly, weekly and daily calendar views, region and importance filters, Google Calendar links and downloadable reminders.
- Twelve calculators, interactive charts, transparent formulas and a cited research library.
- Installable beta with an offline notice, private on-page alerts and an optional [Android scaffold](apps/android/README.md).
- Email and optional Google authentication, saved articles, tracked IPOs, company watchlists, preferences and account deletion.
- Protected editorial forms, draft/review/publish/retract states, revision history, source permissions, schedule configuration, editable social drafts, prices and expense tracking.
- Versioned public API, SEO metadata, robots, sitemap and an independent scheduler adapter.

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run test:db
npm run test:backup
npm run test:scheduler
npm run build
npm run test:production
npx playwright install chromium
npm run test:e2e
npm run test:integration
```

When using an existing compatible Chromium, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to its executable path. Browser tests start a separate server on port 3100. The production isolation test uses an unconfigured build on port 3200. SQL and integration tests require Linux Docker with its local socket. The integration suite uses a temporary database, Supabase Auth, PostgREST, a loopback gateway and a development server on port 3117. It creates and deletes a disposable test account. It never connects to a hosted provider.

## Project structure

| Directory         | Purpose                                                        |
| ----------------- | -------------------------------------------------------------- |
| `apps/web`        | Next.js App Router website and server endpoints                |
| `packages/shared` | Domain types, API client and calculator logic                  |
| `supabase`        | PostgreSQL migration, local configuration and SQL access tests |
| `apps/scheduler`  | Cloudflare scheduled worker adapter                            |
| `tests`           | Desktop and mobile browser tests                               |

See [ROADMAP.md](ROADMAP.md) for verification results and remaining release work.

## Configuration still required

The connected Supabase project has the schema. A new installation needs its own environment variables. Hosted email delivery, Google OAuth, authorized financial providers, notifications, payments, advertising, AI processing and production deployment still need verification. Android remains a separate planned phase. Review [DATA_SOURCES.md](DATA_SOURCES.md), [COMPLIANCE.md](COMPLIANCE.md), [COST_ESTIMATE.md](COST_ESTIMATE.md) and [ARCHITECTURE.md](ARCHITECTURE.md) before release.

## Save or restore a local copy

The project files are stored locally in the execution workspace. Create an independent source archive with Python 3.

```sh
python scripts/package-source.py ../filing-desk-india-source.zip
```

Extract the ZIP on your computer, open the `filing-desk-india` folder, then follow the local setup instructions above. The archive excludes credentials, installed dependencies and generated build output. In the development preview, the footer's **Download project files** link serves the prepared ZIP when the source archive path is configured.
