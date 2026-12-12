# Setup and deployment

## Local website

1. Install Node 24 and run `npm ci` from the repository root.
2. Copy `.env.example` to `apps/web/.env.local`.
3. Set `FILING_DESK_DEMO=true` for a labelled development demonstration.
4. Run `npm run dev` and open http://localhost:3000.
5. Run lint, type checking, unit tests, build and browser tests as documented in README.

Production uses `npm run build` followed by `npm run start`. Both development and production bind to all network interfaces. Supply the canonical HTTPS `NEXT_PUBLIC_SITE_URL` in production.

## Database and accounts

Use a fresh Supabase project for the consolidated migration in this revision. Apply all files under `supabase/migrations/` in filename order using the Supabase CLI or database tools. The second migration adds quote review and hides any earlier unverified observations. Review the data rights and supply verification times before publishing those observations. Review existing databases before changes. Earlier lost-workspace migrations must be reconciled separately.

Configure the web application with the Supabase project URL and browser publishable key. A legacy anonymous JWT key is also supported. Privileged keys are rejected by public configuration validation.

On a Linux Docker host, `npm run test:db` runs the migration and access checks in a disposable PostgreSQL 17 container with Supabase role/auth contract stubs. It does not exercise the GoTrue service.

Run `npm run test:integration` to test the web interface against disposable GoTrue, PostgREST and PostgreSQL containers. Chromium and the local Docker socket are required. The test uses temporary credentials, an isolated network and loopback-only host ports. Automatic email confirmation is limited to the test service. Production must verify email delivery and redirect permissions separately.

For local Supabase, use its documented Docker-compatible CLI setup, then `supabase start` and `supabase db reset`. Run `supabase/tests/access.sql` against the disposable development database using psql with `ON_ERROR_STOP=1`. The SQL tests roll back fixtures.

Register a test account and confirm the email. An owner with trusted database access can assign administration after verifying the user's identity.

```sql
insert into public.user_roles(user_id,role)
values ('REPLACE_WITH_VERIFIED_AUTH_USER_UUID','admin')
on conflict (user_id) do update set role='admin';
```

Set Supabase's site URL and redirect allowlist to the exact application origin and `/auth/callback`. For email confirmation templates using a token hash, use the template supported by Supabase and this callback's `token_hash` and `type` parameters. The callback also accepts a PKCE code.

Google requires a configured Google OAuth client and Supabase provider. Enable `AUTH_GOOGLE_ENABLED=true` only after registration and callback testing.

## Authorized sources and publishing

Sign in as an administrator at `/admin`. Create a source, record its reviewed permission reference and expiry, then enable the source and public display only when authorized. Create original articles in draft or review, then publish verified coverage. Non-news financial content needs a verified timestamp.

Use UTC for date-time input fields in admin forms. Public displays and calendar dates use IST. The admin overview shows the oldest eight articles waiting for review and the next ten scheduled feeds. Choose the newsroom filters to browse records by status. Review a source before selecting it from an editor form.

## Scheduled collection

Set the web server's `SUPABASE_SERVICE_ROLE_KEY`, a random `CRON_SECRET` of at least 32 characters, and exact approved `FEED_ALLOWED_HOSTS`. Secrets stay in the hosting provider's environment settings.

Configure jobs through `/admin/content/jobs`. Test an approved JSON feed against the documented contract before enabling it. The collector endpoint is `POST /api/jobs/collect` with `Authorization: Bearer <CRON_SECRET>`.

The adapter in `apps/scheduler` requires Cloudflare's `SITE_ORIGIN` and matching secret. Its cron is commented out by default. Enable a five-minute schedule only after feed rights, rate limits, runtime duration and quotas are confirmed. A compatible Node host must support this route's execution duration. Independent scheduling does not require the founder's computer.

## Release status

Hosted Supabase email/Google flows, external financial feeds, live AI processing, push delivery, payments, advertisements and a public production deployment have not been configured or tested. The local source ZIP includes setup files and excludes credentials, installed dependencies and build output.

To serve the requested ZIP from a development preview, set the server-only `SOURCE_ARCHIVE_PATH` to its absolute path. The footer download and `/download` route are enabled in development only.
