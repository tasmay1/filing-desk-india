# Scheduled collection

## Current status

The existing Cloudflare account is connected. The Worker named filing-desk-scheduler passed a Wrangler dry run. Cloudflare refused deployment with error 10034 pending account email verification. The Railway staging service has an encrypted cron secret and a host allowlist. The worker has no deployed binding until upload succeeds. Database and web switches start off. The first job targets the Board's monetary policy RSS feed and is paused.

## Deployment procedure

1. Verify the Cloudflare email under [My Profile](https://dash.cloudflare.com/profile). Use Workers Free. The Worker needs script and schedule management only. Do not upgrade the plan. Confirm actual quotas and outbound CPU use.
2. Confirm the web service is healthy over HTTPS and that the production domain does not redirect this endpoint. Use the exact origin without a path or trailing slash for SITE_ORIGIN in apps/scheduler/wrangler.toml. Keep PAUSED set to the string true. Do not commit a credential or place a token in the URL.
3. Set the web service's SUPABASE_SERVICE_ROLE_KEY through the host's encrypted Variables panel. Prefer the project-specific server secret key. It must never appear under a NEXT_PUBLIC name. The web server needs a random CRON_SECRET of at least 32 characters. Generate a distinct secret for each environment and set the exact same value on the matching Worker. Do not share production secrets with staging. Only the collector needs this server key for launch. Manual publishing uses the authenticated administrator.
4. From apps/scheduler run the commands below. The final secret command prompts for the protected value. Set it in the Cloudflare dashboard instead if preferred.

```sh
npx wrangler@4.173.1 deploy --dry-run
npx wrangler@4.173.1 deploy
npx wrangler@4.173.1 secret put CRON_SECRET
```

5. Check authorization without credentials first. POST /api/jobs/collect must return 401 once configured, or 503 before configuration. A valid bearer token must return paused until COLLECTION_ENABLED=true. Test one job at a time in a separate environment. Verify the original item URLs and dates against the publisher. Ensure no unreviewed import is public.
6. Record permission and expiry in Admin → Source permissions, set the commercial display switch only where permitted, and confirm the exact approved host in FEED_ALLOWED_HOSTS. Enable the reviewed job in Scheduled data feeds, turn on collection under Plans and costs, and set COLLECTION_ENABLED=true. Keep the source's AI switch off without additional written evidence. Confirm the cron expression is */15 * * * * and change PAUSED to the string false. Deploy again and confirm the next two runs. [Cron trigger changes](https://developers.cloudflare.com/workers/configuration/cron-triggers/) can take several minutes to propagate.
7. Refresh controls exist at four levels. The Worker wakes every 15 minutes, the server checks a global switch, the database enforces a per-source minimum interval, and jobs have their own intervals. A five-minute source requires provider approval, sufficient headroom and changes to the cron expression, provider minimum and specific job. Leave slower jobs unchanged. Each trigger makes one HTTPS POST. Free plan constraints include 10 ms CPU per invocation. Monitor actual CPU and errors before increasing frequency.
8. Check Admin → Scheduled feeds and Recent ingestion runs. Each claim has a four-minute lease. There are at most three leased jobs across sources and one per source. Five failures disable the job. Backoff doubles up to a day. A stale completion cannot finish a new lease. Investigate the recorded code and correct the cause before re-enabling. The dashboard includes expired permissions and last successful checks. Do not manually reset active leases.

## Pause and recovery

Clear the global collection switch first. Set the Worker PAUSED=true and stop the trigger for prolonged outages. Clear AI separately. If the database is unavailable, set COLLECTION_ENABLED=false in Railway and redeploy. This stops new imports. A job already running can finish. Review drafts and run logs, verify licences and rotate access keys if required. Resume only after a single controlled test. A non-2xx or partial response raises a Worker error. Do not add uncontrolled Worker retries.
