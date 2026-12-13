# Integration handoff · 13 December 2026

## Completed releases
- IPO lifecycle projections and tentative-date cues deployed.
- Test-only Razorpay checkout and subscription ledger deployed. Live payments are disabled. Credentials are missing.
- MFA-protected importer, dry run, source rights checks, audit log and rollback deployed.
- Gemini PR #3 merged at `ddd8528745ca2be193bbb3b839a737b07136954c`. It adds research documentation and private JSON datasets. No user-visible app code changed.

## Dataset counts and disposition
- IPOs: 23 total, 0 publication ready, 23 restricted.
- Filings: 47 total, 0 ready, 47 restricted.
- News: 46 total, 32 marked ready, 14 restricted.
- Calendar: 41 total, 16 marked ready, 25 restricted.
- No records were imported. Current database reads 14 published articles, 9 verified IPOs, 3 filings and 72 events.
- Review documentation supersedes earlier assumptions about approvals. Generic RBI items are not publishable because the source is not enabled and the RBI deep link requires written consent. Use only manually cleared RBI PRIDs. English PIB automatic collection and broad reproduction require additional confirmation. Public-domain source facts still require exact source and row mapping. Existing MFA import action remains required.
- No IPO or filing is ready. Do not add TradingView widgets. Its commercial rights and exact India symbol coverage are unresolved or denied. Direct users to official NSE/BSE pages.
- PR CI still reports a failure from a stale base commit, while the other check passed. The latest base checker validates all envelopes and reconciles their record counts without importing. The merged main run is still in progress at time of update.

## Next steps
1. Inspect the merged main CI result and deploy only if its tree introduces app changes. Confirm Railway health and public counts afterwards.
2. Have an MFA editor review source IDs, exact URLs, dates and rights for eligible Fed/BLS/PIB rows. Dry run then save private drafts. Publish individual records through editorial approval.
3. Recheck the source review matrix before enabling collection. Current feed errors include RBI, OGD and BLS.
4. Provide Razorpay test key, separate webhook secret and matching test plan IDs only through Railway secrets on restricted staging to exercise hosted checkout. Keep public beta off.
5. Android 0.4.1 passed emulator testing. No data import or Play release is made.

Additional recurring infrastructure cost target remains ₹0.
