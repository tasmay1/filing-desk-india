# Filing Desk India public beta

[Open the beta](https://web-staging-0695b24d.up.railway.app) · [Health](https://web-staging-0695b24d.up.railway.app/api/health)

The Railway environment remains named **staging**. The application uses a separate mode, **beta**. Anyone with the link can browse. Noindex and the empty sitemap discourage search indexing. Never rely on these settings for confidentiality.

| Application mode | Website access | Registration | Indexing |
| --- | --- | --- | --- |
| staging | Basic login with a password of 24 or more characters | Closed by default | Blocked |
| beta | Public browsing | Closed even if an enable flag is supplied | Blocked |
| production | Requires explicit approvals, publisher details and reviewed content | Separate decision after verification | Only approved public pages |

## Railway configuration

Use the existing project, web service and staging hostname. Leave the private repository, database, domains, cron credential, Turnstile site key and server variables in place. Set these non-secret web service variables.

```dotenv
DEPLOYMENT_STAGE=beta
NEXT_PUBLIC_SITE_URL=https://web-staging-0695b24d.up.railway.app
RELEASE_APPROVED=false
REGISTRATION_ENABLED=false
AUTH_GOOGLE_ENABLED=false
FILING_DESK_DEMO=false
COLLECTION_ENABLED=false
# Start disabled. For the narrow exception see SCHEDULER.md.
BOARD_RSS_ENABLED=false
AI_ENABLED=false
IPO_SUBSCRIPTIONS_ENABLED=false
RAZORPAY_TEST_ENABLED=false
```

The existing STAGING_PASSWORD stays in encrypted Variables for rollback. Beta ignores it. Leave SOURCE_ARCHIVE_PATH unset. The standard railway.json build and startup commands run the same preflight for each mode. Beta requires a configured Turnstile widget, strong cron credential, working hosted API and the registration guard from migration 20261212104357. Do not set a release approval to get past a failed preflight. The staging and production promotion workflow remains reserved for those modes.

## Authentication controls

The UI omits registration. The server rejects signup actions and Google account creation. Supabase's Auth settings endpoint can still report signups enabled at the provider level. The database trigger rejects new accounts without an administrator-issued invitation, including direct public Auth calls. A client cannot set the invitation column through user metadata. Existing sessions, password authentication, MFA and recovery remain separate. Invitations never grant an admin role.

In Supabase Auth, also disable **Allow new users to sign up** for a cleaner rejection before requests reach PostgreSQL. Verify the exact callback URLs, real delivery, Turnstile verification and recovery before allowing registration. An owner can invite a controlled account from Supabase after email setup and verify it using [the admin procedure](DEPLOYMENT.md#supabase). When authorized, use a separately reviewed migration to remove the invitation guard and enable registration only outside beta. Check private roles, deleted users and confirmation behavior first.

## Verification and rollback

From the repository root with Node 24, install the locked dependencies and Chromium. Follow the read-only local Supabase setup in [Deployment](DEPLOYMENT.md). After a production build, run the following.

```sh
EXPECT_STAGE=beta node --env-file=.env.hosted.local scripts/test-hosted.mjs
node --env-file=.env.hosted.local scripts/test-beta.mjs
node --env-file=.env.hosted.local scripts/test-staging.mjs
export SITE_URL=https://web-staging-0695b24d.up.railway.app
GITHUB_SHA=d83e9432e4dad18298692400be5e11e6c3f36928 EXPECT_STAGE=beta node scripts/probe.mjs
BETA_URL="$SITE_URL" npm run test:beta
```

The example pins the verified beta application. For later releases replace GITHUB_SHA with the full intended deployment commit. The loopback test uses Cloudflare's public test widget key only on localhost. The remote test uses fresh browser contexts without authentication. It sends no mail and requires no service key. Confirm the external revision and inspect redacted logs. Test known private draft URLs without credentials. Keep the scheduler and all unapproved sources paused.

For an access failure, restore DEPLOYMENT_STAGE=staging using the retained STAGING_PASSWORD and redeploy. Revert the web service to the last known working private deployment if the current build fails. Confirm an unauthenticated 401 on the home page, noindex, a healthy response with the expected revision, and no access to drafts. Keep the protective database migration in place. Never reset the database or roll back credentials as part of a web rollback.
