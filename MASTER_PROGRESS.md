# Integration handoff · 13 Dec 2026

- Base web release 34cc27d. Research branch is independent. PR #1 is the earlier editorial review archive. No financial-data PR at intake. No new records imported.
- IPO milestone 1 uses the anonymous RLS projection and existing RBI job. Verified date changes recalculate open and closed windows in IST. A tentative flag freezes them. Allotment and listing require affirmative editorial evidence. No ranking or price predictions.
- Next implement test billing and audited import. Keep real payments off. Missing test key pair, webhook secret and monthly and annual test plan IDs. Recheck the PR queue before final handoff.

## Test billing
- IPO release fb6336b deployed and checked on Railway. Test payment ledger and RLS, admin console, provider checkout adapter, signature handling, deduplication, failure and refund handling, cancellation and test entitlement checks passed local gates using provider mocks. No paid access or external gateway test. See BILLING_REVIEW.md.
- Next release the MFA import tool and verify live permissions. Do not enable checkout on the public service.

## Import release
- Billing 95ae40c is deployed, with checkout gated to test keys and MFA on restricted staging. GitHub release checks passed. Public API had 14 stories, 9 IPOs, 3 filings and 72 calendar entries at verification.
- New /admin/imports uses authenticated RLS with a 30-minute dry-run digest, current rights checks, private inserts, error and batch history and unchanged-draft rollback. CLI validates only. See EDITORIAL_IMPORT.md. Admin shows source age, due time and failures. Reuse existing Cloudflare scheduling, deduplication, reviewed correction notes and retry limits.
- Android 52362d7 adds stage filters and unconfirmed date indicators. No in-app payments.
- Next check for a financial-data PR. Inspect DATA_HANDOFF.md, DATA_PROGRESS.md, registry and JSON at its exact head, map the schema and verify original rights before dry run and review. PR #1 is unrelated. Do not change the research branch. No research records were imported. Recheck RBI after its next hourly retry and the two daily HTTP failures on the next schedule. No paid service changes.
- Recovery uses the previous web SHA on the same Railway service, preserving stage and secrets. Keep additive columns and history. No data rollback is needed for application rollback. Use the import history action for private batch rollback only.

## Verified release record · 13 December 2026

- Public milestone 8530963 is live at https://web-staging-0695b24d.up.railway.app (Railway 6b03ad4e-0c2e-40ad-9109-05f7d79b1427). GitHub run 49097976820 passed. Previous web milestones fb6336b and 95ae40c also passed GitHub checks.
- All three migrations applied. Public counts unchanged. Supabase confirms RLS and no anonymous reads on orders, test transactions and import history. Signed-out admin and payment endpoints refused access. Last observed Fed refresh succeeded at 15:53 IST. Scheduled RBI retry and daily OGD and BLS recovery still need checking.
- Research handoff validation runs in the existing website checks for PRs from gemini/financial-data to main. Only structural checks are automated. The base schema and script are read from Git, without credentials. Do not merge raw datasets into public assets. No recurring monitoring service has been added.
- Next task: inspect the exact financial PR head when available. Check the data audit files, source approvals and holdbacks, run the authenticated dry run and review the accepted records. Current handoff has no such PR. No service keys or payment activity are required for import.
