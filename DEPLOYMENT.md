# Release and rollback

## Current installation

Use the existing **filing-desk-india** Supabase Free project, ref `abqnflbykuoytalagqcu`, region Tokyo. The owner created it in this region. Moving data or creating a second paid project is unnecessary. The repository stores no project key. [Production checklist](PRODUCTION_CHECKLIST.md) records the actual release status.

The minimum public service needs a Node 24 web process, the hosted database, a verified publisher, reviewed original coverage, email and abuse controls. Launch can proceed without an AI key, market prices, billing or advertising. Use the assigned HTTPS hostname before purchasing a custom domain.

The existing Railway staging environment hosts the [public beta](PUBLIC_BETA.md). The private staging directions below apply to rollback or a separate review. See [access and exact callback URLs](OWNER_ACTIONS.md). Keep the deployed environment isolated. The application database already holds private drafts and an editorial contact, so use disposable local services for destructive tests.

## Restore or run locally

Use Node 24 and npm 11. From the repository root run `npm ci`. Copy `.env.example` to `apps/web/.env.local` and supply the public project settings for the intended environment. Set FILING_DESK_DEMO=false. Run `npm run dev -- --hostname 127.0.0.1`. Use the labelled demo only for local UI testing without a connected backend. Do not run integration tests against a live database.

For a clean production check leave all hosted credentials out of the build and run the README test suite. To check the hosted API, create a local ignored `.env.hosted.local` containing only NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Run the following commands from the repository root after a clean build.

```sh
node --env-file=.env.hosted.local scripts/test-hosted.mjs
node --env-file=.env.hosted.local scripts/test-staging.mjs
```

The second command uses Chromium, a loopback server, a temporary Basic password and a private test origin. It exercises the built app against real anonymous public data without sending mail or changing hosted records. Use PLAYWRIGHT_CHROMIUM_EXECUTABLE if Chromium is already installed.

## Supabase

1. [Project dashboard](https://supabase.com/dashboard/project/abqnflbykuoytalagqcu). The six migrations under supabase/migrations already ran here. The first two files retain the original SQL with version prefixes aligned to the hosted history. Do not reapply them. For a separate empty project, apply all six files in ascending filename order through Supabase SQL Editor or a reviewed Supabase CLI migration job. Do not run bootstrap.sql, access.sql or controls.sql on the hosted project. Never reset the live database.
2. Under Project Settings → API Keys, copy the publishable key to NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and the HTTPS project URL to NEXT_PUBLIC_SUPABASE_URL on the web host. Keep any privileged key exclusively in secure server variables. Avoid legacy anonymous keys on new projects. Do not grant browser access to filing_private.
3. Under Authentication → URL Configuration, set Site URL to the exact HTTPS origin and add its /auth/callback and /auth/callback?type=recovery URLs. Add the actual staging callbacks individually. Remove development URLs before public launch. Do not use broad wildcards. Enable email/password with email confirmation. Keep anonymous signup off. Set signup and sign-in rate limits, short access-token lifetimes and secure password change policies. Check TOTP enrollment and verification in MFA settings.
4. In Cloudflare Turnstile use the existing managed staging widget for the staging host and create a separate managed widget for the final hostname. Set the public site key in TURNSTILE_SITE_KEY on the server and store the secret in Supabase Authentication → Attack Protection → CAPTCHA → Turnstile. Test sign-in, signup, and password recovery from outside your account. Confirm unauthenticated users cannot view /admin and that an ordinary reader cannot call staff APIs.
5. [Resend domains](https://resend.com/domains). Verify a sender subdomain you control. Copy the exact SPF, DKIM and MX records returned for that domain into DNS. Keep one SPF policy per hostname. Add a DMARC policy at the appropriate _dmarc record, start with reporting to a monitored address and strengthen after alignment checks. In Supabase custom SMTP set smtp.resend.com, port 465 with TLS, username resend and a sending-only Resend API key in the encrypted password field. Set the verified sender and turn off email link tracking. Never place the SMTP key in the web client. Test confirmation, expiry, resend, password reset and sign-in after changing the password. Default hosted mail is restricted to team recipients.
6. To use Google sign-in later, set the Google OAuth web client redirect to the Supabase project URL followed by /auth/v1/callback. Store the client ID and secret in the Supabase Google provider, configure the consent screen and test with approved users. Then set AUTH_GOOGLE_ENABLED=true. Google AI Studio and Search Console are separate services.
7. Check Authentication → Users before sending anything. An existing invitation must not be duplicated. For an explicitly authorized new invitation, a privileged operator can insert one SHA-256 digest of the exact lowercase recipient into filing_private.invite_permits with a ten-minute expiry. Use a bound email parameter in a trusted connection. Never add a recipient to source control. Immediately invite that one address in Supabase Authentication → Users. The permit covers the intermediate Auth insert only. A deferred constraint also requires the real invited_at value by commit. No admin privilege is granted. Confirm consumption, remove any expired permit and never disable the guard for an invitation.

   For an empty account directory the tested operator alternative is `node scripts/invite-owner.mjs` in the protected server environment. Provide OWNER_INVITE_EMAIL and matching SHA-256 OWNER_INVITE_DIGEST, with OWNER_INVITE_REVISION pinned to RELEASE_REVISION. Use a one-time command and clear those settings afterwards. Do not add it to a regular start command. The default sender is restricted. Verify provider logs and the invited account without logging a token.

8. Confirm the owner's email, set a password through /profile, then select **Set up authenticator** and enter the setup key in a trusted authenticator. Verify a current six-digit code. Confirm the owner's identity independently in Authentication → Users before running the following SQL. Substitute only the verified owner UUID. A second person should confirm the account selection where possible.

```sql
insert into public.user_roles(user_id,role)
select u.id,'admin' from auth.users u
where u.id='REPLACE_WITH_VERIFIED_UUID'::uuid and u.email_confirmed_at is not null
  and exists (select from auth.mfa_factors f where f.user_id=u.id and f.status='verified' and f.factor_type='totp')
on conflict (user_id) do update set role='admin'
returning user_id,role;
```

Require one returned row. Sign in and verify again to access /admin. Remove a role by deleting only its reviewed user_roles row, then revoke sessions through the dashboard. No role is granted through account metadata. Do not delete the sole administrator without testing another recovery path.

### Opening registration

Ordinary reader accounts need three switches, in this order. Close in reverse.

1. **Email.** Custom SMTP in Supabase Auth (Resend, verified `mail.filingdeskindia.net`, sending-only key). Site URL `https://filingdeskindia.net`, redirect `https://filingdeskindia.net/auth/callback`. Set the Confirm signup template link to `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email` so confirmation works on any device, and the recovery template to `type=recovery`. Keep Turnstile on.
2. **Database.** `update public.feature_flags set enabled=true where key='public_registration';` (owner role only). `registration_guard_active()` then returns false. Beta preflight refuses to start while it is on.
3. **Website.** Railway `REGISTRATION_ENABLED=true`, then redeploy. Google sign-in stays off (`AUTH_GOOGLE_ENABLED`).

To close sign-ups immediately set the flag back to false; existing accounts are kept.

## Hosting and release

1. [Railway](https://railway.com/dashboard) → check the actual workspace is on Free or a no-card trial with no automatic charges. Stop if a purchase or paid upgrade is required. Use project filing-desk-india and service web. Keep root directory at the repository root. Use the private GitHub connection with deployment on push disabled, or upload only a clean Git checkout through the authorized CLI. Use one replica. Do not deploy the workspace directory containing the backup archive.
2. Use the existing isolated staging environment and HTTPS hostname. For a replacement, generate its own Railway HTTPS domain. Set DEPLOYMENT_STAGE=staging, NEXT_PUBLIC_SITE_URL to the exact origin without a trailing slash, the two Supabase public settings, FILING_DESK_DEMO=false and a unique random STAGING_PASSWORD of at least 24 characters in Railway Variables. Generate secrets with a password manager. Do not store them in repository files or chat. Keep release flags, collection, subscriptions, AI, live payments and ads disabled. Do not set SOURCE_ARCHIVE_PATH. Use a separate empty database for destructive staging tests. Treat this connected database as production and restrict testing to reviewed accounts and read-only public data.
3. railway.json requests Railpack, `npm run build`, and `node scripts/preflight.mjs && npm run start`. Next listens on 0.0.0.0 and the platform PORT. Keep PORT dynamic. Check /api/health for status, stage and revision. Startup timeout is 90 seconds and failure restart retries are capped at three. Use the staging username **review** with the protected password. The public preview must challenge unauthenticated requests. Keep its URL out of search indexes.
4. For the optional GitHub deployment workflow, on GitHub set environment-scoped project tokens named RAILWAY_TOKEN and a SITE_URL variable separately for staging and production. Set the staging password secret only on staging. Protect production configurations, require a reviewer if available, and restrict releases to main. For CLI uploads, set RELEASE_REVISION on the target to the reviewed commit if Railway does not supply a Git revision. Run **Stage and promote** with promotion off. It verifies the health revision after the upload. Resolve all failing checks before any production action. For a direct deployment use the same `node scripts/probe.mjs` check, with SITE_URL, EXPECT_STAGE, GITHUB_SHA (full deployed SHA) and, only on staging, STAGING_PASSWORD injected through a secure environment. The probe checks the active release, HTTPS, staging challenge, protected scheduler, content API, CSP nonce and indexing. In production it also requires indexable reviewed news and IPO detail pages, correct canonicals and article metadata.
5. Finish the [owner checklist](OWNER_ACTIONS.md). Verify real articles, IPO documentary evidence, contact details, the correction mechanism, mobile performance and database restore. For an approved revision set the production environment variable APPROVED_SHA in GitHub to the full reviewed commit hash. Use a dedicated production Railway environment with DEPLOYMENT_STAGE=production, the verified HTTPS origin, completed Supabase and Turnstile settings, and explicit SECURITY_REVIEWED, POLICIES_APPROVED, CONTENT_APPROVED and RELEASE_APPROVED flags set to true only after those checks. Remove staging credentials. The startup checks require the publisher fields and publicly readable article and IPO records. Run the workflow from main with promotion enabled. It stages the same revision first. Keep secrets separate for each environment.
6. Confirm HTTPS and redirects, the public homepage and API, a reviewed article and IPO, /robots.txt, /sitemap.xml, /download returning 404 and no private route indexing. Check a fresh browser. Set up Search Console using the URL-prefix property, put the HTML-tag content value in GOOGLE_SITE_VERIFICATION and rebuild. Submit the production sitemap. For a later custom domain use Railway's exact DNS target, wait for TLS, then change the canonical origin, callbacks, CAPTCHA hostnames and Search Console property together.
7. Review Railway deployment and application error logs, uptime, restart loops, memory, network egress and billing limits daily. The app logs a safe route and error digest. Never log request bodies, callback URLs, session tokens or provider keys. Apply trusted proxy rate limits before scale. TRUST_PROXY_IP must stay off until ingress is proven to replace the final forwarded address. The fallback cap is shared per process, 20 mutation/auth requests and 90 API requests per minute. Configure alerts for 5xx, failed imports, stale data and unexpected spend. Do not use artificial traffic to keep free services awake.

## Backups, disaster recovery and rollback

- Before migrations and daily once public, create encrypted off-site backups under owner control. The Free tier is not a substitute for independent recovery. Use a compatible PostgreSQL client and the dashboard's direct or session-pooler connection via a protected service definition and password file. Never paste passwords into shell history. Example for application data after configuring a secure PG service named filingdesk.
```sh
umask 077
pg_dump --dbname=service=filingdesk --schema=public --schema=filing_private --format=custom --no-owner --file=desk.dump
pg_restore --list desk.dump
```
- Encrypt before transfer and restrict restore access. Include the migrations and configuration inventory. A schema-only scope omits managed Auth users, Storage objects, SMTP settings, API keys and roles. Preserve authorized identity data and file objects separately following [Supabase backup guidance](https://supabase.com/docs/guides/platform/backups). Verify consent and retention before scheduling exports. Test a restore into an isolated matching project with identity references preloaded. Never overwrite the live project. Reconcile erased identities before reconnecting. For a full disposable local PostgreSQL restore run `npm run test:backup`. It creates a separate database, restores the dump and runs the policy and quota tests.
- During an incident pause Cloudflare and disable imports and AI in the admin panel. Restrict ingress, snapshot the database, roll Railway back to the last known compatible deployment and check the revision and user flows. If the schema changed, prefer a reviewed forward fix. For data loss restore into a separate project and compare permissions, counts, ownership and sampled content before switching environment values. Revoke old sessions, redeploy, verify the API, then resume approved jobs gradually.
- Rotate service credentials in their provider consoles. Update the host's encrypted variables, confirm the new values work and revoke old ones. For a cron rotation pause both ends, rotate both secrets, verify unauthorized and authorized requests, then resume. Keep a dated operator log without key values.
