# Filing Desk India — Claude Code handover

Read `AGENTS.md` first and follow its rules. This is an existing financial news and IPO research project, not a new build. The canonical repository is `tasmay1/filing-desk-india`, default branch `main`. Public website: https://filingdeskindia.net. Preserve the existing hosting, database, application and editorial workflows.

## Read first
- `README.md`, `ARCHITECTURE.md`, `DEPLOYMENT.md`, `PRODUCTION_CHECKLIST.md`, `ROADMAP.md`, `SPRINT.md`, `PUBLIC_BETA.md`.
- `SOURCE_PERMISSIONS.md`, `DATA_SOURCES.md`, `MARKET_DATA_PROVIDERS.md`, `COMPLIANCE.md`, `COST_ESTIMATE.md`.
- `apps/android/README.md` for current Android scope. Treat documentation as potentially stale; verify actual code, current branch, deployments and open work before claiming status.

## Repository map
- `apps/web`: Next.js web application and server APIs.
- `apps/android`: Android scaffold; inspect its current implementation before claiming parity.
- `packages/shared`: shared types, API client, calculators.
- `supabase`: database migrations, local configuration, SQL access tests.
- `apps/scheduler`: Cloudflare scheduler adapter.
- `tests`: browser checks.

## Development
Use Node 24 LTS and npm 11; use `npm ci`. For a credential-free local demo, `npm run demo`. See README for local configuration and complete test prerequisites. Run lint, typecheck, unit tests, build and relevant browser tests before claiming verification. Run database, backup, scheduler, production and integration checks where relevant and supported. Never point test suites at the production database. Never fabricate test results.

## Access and safety
Use the owner's existing GitHub, Railway and Supabase connections after interactive authorization. Scope access to this project. Start production database inspection read-only and with narrow queries; propose migrations and test locally before owner-approved production writes. Preserve RLS, authorization, editorial review, source licensing, public-display and AI-use permissions, audit trails, deduplication and provenance. Never publish unverified market data or enable unapproved sources. Do not change feature flags, activate paid services, make destructive changes, publish/deploy to production or modify credentials without explicit approval. Keep tokens, passwords, private data and `.env` files out of commits, prompts, logs and screenshots. Use approved secret stores, not pasted credentials.

## Work alongside Codex, ChatGPT and Antigravity
Fetch latest `main`, check open PRs and issues, and use a separate branch for each task. Do not overwrite another agent's changes. Keep diffs focused, document changed files and actual test results, and submit a pull request for review. Update ROADMAP.md for completed work and blockers. Never bypass CI or branch protection. Do not assume external agents' chat history is available: coordinate through repository documentation, issues and pull requests.

## Initial task
Inspect current implementation, existing issues and deployments (read-only). Report the top actionable bugs, reliability/security concerns, missing features, SEO issues and website/Android parity gaps. Choose a focused repair only after verifying current state and avoiding overlapping work. Provide a PR with tests, known limitations and any deployment steps requiring owner approval.
