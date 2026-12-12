# Scheduled collection

## Current scoped beta

Cloudflare checks the authenticated Railway collector every 15 minutes at minutes 08, 23, 38 and 53 UTC. Jobs are leased by Supabase with one lease per source, at most three claims per tick, source throttles, exponential backoff and disablement after five failures. A delayed fourth job is eligible on the next tick. Keep the Worker schedule, secret and protected endpoint. The service reports partial failures as 503. Existing health probes and the scheduled collector monitor availability. Review failed jobs and last success in Admin.

| Gate | Exact scope | Result |
| --- | --- | --- |
| BOARD_RSS_ENABLED and FEED_ALLOWED_HOSTS=www.federalreserve.gov | Existing Board monetary feed, 15 minutes | Private headline shells with original timestamps. |
| INDIA_RSS_ENABLED | RBI press RSS hourly and Data.gov.in catalogue daily | Only private leads for MFA reviewers. India source approval never grants display. No bodies or inferred timezones. Check actual release dates. |
| BLS_CALENDAR_ENABLED | [BLS iCalendar](https://www.bls.gov/schedule/news_release/bls.ics), daily | Match supported public series in US Eastern time, next 120 days. Keep existing source keys and reviews. New dates are unverified. Check any change or cancellation manually before replacing an existing date. |

The hourly RBI lease also advances private SEBI prospectus windows using the Indian date, without inferring allotment, listing or trading. Verified IPO milestones feed the calendar on read. Public articles require an editor's published state, a due publication timestamp and a permitted active source. RLS enforces the time at read without a publish job. Corrections and withdrawals take effect on the next read. Company discovery is ready in the general filing adapter but no permitted endpoint is configured. Existing health and lease controls require no new infrastructure.

General collection, AI and all additional hosts stay disabled. Scoped jobs check the source UUID and exact URL and reject redirects. Per-process conditional GET reuses metadata snapshots when the provider responds 304. Database keys still deduplicate after restarts. Disable each job in Admin before disabling its own flag. The global operations stop prevents new job claims. Do not clear a live lease by hand.

## General importer outside beta

The staging upload is complete. Steps 1–4 describe verification or a future redeployment. Do not replace the configured origin with the blank template.

1. Stay on Workers Free. The Worker needs script and schedule management only. Confirm actual quotas and outbound CPU use.
2. Confirm the web service is healthy over HTTPS and that the production domain does not redirect this endpoint. Use the exact origin without a path or trailing slash for SITE_ORIGIN in apps/scheduler/wrangler.toml. Keep PAUSED set to the string true. Do not commit a credential or place a token in the URL.
3. Set the web service's SUPABASE_SERVICE_ROLE_KEY through the host's encrypted Variables panel. Prefer the project-specific server secret key. It must never appear under a NEXT_PUBLIC name. The web server needs a random CRON_SECRET of at least 32 characters. Generate a distinct secret for each environment and set the exact same value on the matching Worker. Do not share production secrets with staging. Only the collector needs this server key for launch. Manual publishing uses the authenticated administrator.
4. From apps/scheduler run the commands below. The final secret command prompts for the protected value. Set it in the Cloudflare dashboard instead if preferred.

```sh
npx wrangler@4.173.1 deploy --dry-run
npx wrangler@4.173.1 deploy
npx wrangler@4.173.1 secret put CRON_SECRET
```

5. Check authorization without credentials first. POST /api/jobs/collect must return 401 once configured, or 503 before configuration. A valid bearer token must return paused until COLLECTION_ENABLED=true. Test one job at a time in a separate environment. Verify the original item URLs and dates against the publisher. Ensure no unreviewed import is public.
6. Record permission and expiry in Admin → Source permissions, set the commercial display switch only where permitted, and confirm the exact approved host in FEED_ALLOWED_HOSTS. Enable the reviewed job in Scheduled data feeds, turn on collection under Plans and costs, and set COLLECTION_ENABLED=true. Keep the source's AI switch off without additional written evidence. Confirm the cron expression is 8,23,38,53 * * * * and change PAUSED to the string false. Deploy again and confirm the next two runs. [Cron trigger changes](https://developers.cloudflare.com/workers/configuration/cron-triggers/) can take several minutes to propagate.
7. Refresh controls exist at four levels. The Worker wakes every 15 minutes, the server checks a global switch, the database enforces a per-source minimum interval, and jobs have their own intervals. A five-minute source requires provider approval, sufficient headroom and changes to the cron expression, provider minimum and specific job. Leave slower jobs unchanged. Each trigger makes one HTTPS POST. Free plan constraints include 10 ms CPU per invocation. Monitor actual CPU and errors before increasing frequency.
8. Check Admin → Scheduled feeds and Recent ingestion runs. Each claim has a four-minute lease. There are at most three leased jobs across sources and one per source. Five failures disable the job. Backoff doubles up to a day. A stale completion cannot finish a new lease. Investigate the recorded code and correct the cause before re-enabling. The dashboard includes expired permissions and last successful checks. Do not manually reset active leases.

## Pause and recovery

Clear the global collection switch first. Set the Worker PAUSED=true and stop the trigger for prolonged outages. Clear AI separately. If the database is unavailable, set COLLECTION_ENABLED=false in Railway and redeploy. This stops new imports. A job already running can finish. Review drafts and run logs, verify licences and rotate access keys if required. Resume only after a single controlled test. A non-2xx or partial response raises a Worker error. Do not add uncontrolled Worker retries.

### Daily source failures

The two daily imports stop after two consecutive failures. They identify the beta and its contact page on requests. A rejection logs only a status code, unsupported encoding or size error. Never follow an unexpected redirect, spoof a client, relax TLS or route around a denial. On 13 December the first Cloudflare tick successfully refreshed RBI metadata. Railway could not retrieve either daily endpoint even though manual imports succeeded. Review the next run after 01:38 IST on 14 December. After two failures use the approved bulk workflow while checking provider support. Never enable a replacement host without review.
