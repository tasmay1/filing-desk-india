# Integration handoff · 13 December 2026

## Deployed milestones
- IPO lifecycle projection and tentative-date cues. Railway commit fb6336b.
- Test-only Razorpay order/subscription routes, signed webhooks, replay protection, refund ledger and MFA monitor. Public beta returns 404 on payment routes. Provider test keys and plan IDs are missing. No external charge was made.
- MFA-gated import dry run, permission checks, private drafts, audit history and rollback. Railway commit 8530963.
- Latest main commits f7a68b7 add a read-only CI preflight for Gemini's data envelope. No app deployment required.

## Financial PR #3 review
- Branch `gemini/financial-data`, head `017f06afb3dfa032292c50a902bb2b2c9e2e32a8`. Includes handover/progress docs, four JSON envelopes and source registry.
- Reconciled: 23 IPOs, 47 filings, 46 articles, 41 events. Ready: 0 IPOs, 0 filings, 32 articles, 16 events. Restricted: 23, 47, 14, 25.
- Do not import restricted records. Ready subset contains 13 PIB and 6 Fed news; 13 RBI news; 3 RBI, 2 Fed, 2 PIB and 9 BLS events. Current database blocks RBI public display. Review exact source mapping, URL, rights, publication date and timezone for every candidate. Do not copy the research registry into production permissions.
- PR CI initially failed because the checker expected flat JSON arrays. Main now has a documented envelope/count preflight. It cannot approve rights, import or publish. Recheck the PR against its new base.
- Current public API: 14 published articles, 9 verified IPOs, 3 filings, 72 events. Fed collection succeeded. RBI, OGD and BLS show earlier failures.

## Next steps
1. Review PR #3 checks and evidence. Use the existing MFA importer for only records matching active source rights. Dry-run, inspect then import as private drafts. Editorially approve publication.
2. For provider sandbox checkout, configure test-only Razorpay key ID, key secret, separate webhook secret, monthly and annual test plan IDs matching ₹99/₹999 and isolated staging. Keep public beta checkout off.
3. Keep TradingView off until license, supported instruments and delay are confirmed. See `MARKET_DATA_COMPLIANCE.md`.
4. Android 0.4.1 passed build/emulator tests. Source redistribution rights and Play authorization remain outstanding.

No paid data feed or infrastructure was activated.
