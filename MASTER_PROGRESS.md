# Integration handoff · 13 Dec 2026

- Base web release 34cc27d. Research branch is independent. PR #1 is the earlier editorial review archive. No financial-data PR at intake. No new records imported.
- IPO milestone 1 uses the anonymous RLS projection and existing RBI job. Verified date changes recalculate open and closed windows in IST. A tentative flag freezes them. Allotment and listing require affirmative editorial evidence. No ranking or price predictions.
- Next implement test billing and audited import. Keep real payments off. Missing test key pair, webhook secret and monthly and annual test plan IDs. Recheck the PR queue before final handoff.

## Test billing
- IPO release fb6336b deployed and checked on Railway. Test payment ledger and RLS, admin console, provider checkout adapter, signature handling, deduplication, failure and refund handling, cancellation and test entitlement checks passed local gates using provider mocks. No paid access or external gateway test. See BILLING_REVIEW.md.
- Next release the MFA import tool and verify live permissions. Do not enable checkout on the public service.
