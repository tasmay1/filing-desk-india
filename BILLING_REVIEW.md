# Filing Desk Pro · review draft

The monthly ₹99 and annual ₹999 amounts are configurable sandbox examples. No real offer, renewal, receipt or tax invoice is issued. A separate one-time order tests checkout only. Core news, IPOs, corporate filings, calendar, calculators and basic watchlists remain free.

## Restricted test setup

Use only an isolated, access-controlled staging deployment. Do not change the public beta stage, weaken the staging password or put keys in chat. Set RAZORPAY_TEST_ENABLED, RAZORPAY_KEY_ID (test prefix only), RAZORPAY_KEY_SECRET and a separate RAZORPAY_WEBHOOK_SECRET in Railway. Use at least 24 characters for each secret. Set RAZORPAY_MONTHLY_PLAN and RAZORPAY_ANNUAL_PLAN to test plan IDs matching the INR prices and intervals in Admin. Use a test-mode webhook at /api/payments/webhook for payment.captured, payment.failed, payment.refunded, refund.processed and subscription lifecycle events including subscription.charged. The endpoint checks the HMAC over original bytes.

With administrator MFA open /admin/billing. Test one order, both subscription intervals and any UPI option the provider offers. Dismiss, fail and retry checkout. Replay delivery, cancel immediately and refund a captured test payment. Compare IDs in the gateway and local ledger. Verify no entitlement from checkout alone. Disable the flag after testing. Do not connect a real merchant account to this flow.

## Proposed terms for owner review

- Show included services, total price, interval, taxes, consent and renewal date before any recurring purchase. Test plans stop after two cycles. The test cancellation control stops the subscription immediately. Approve real cancellation timing and the dispute contact before launch.
- A cancellation does not itself issue a refund. Only administrators can request full test refunds. The provider confirms final amounts. Establish eligible grounds, statutory protections, turnaround and escalation before offering real refunds.
- Checkout is hosted by Razorpay. Keep account IDs, gateway references, timestamps, status and amounts for reconciliation only. No card details, PINs, CVVs, bank credentials or raw webhooks are retained. Define lawful retention, deletion exceptions, processor notices and grievance handling before launch.
- Test receipts have no tax effect. Merchant KYC, pricing, provider fees, GST registration and invoicing including numbering, tax breakdown and credit notes require separate review. No current fixed fees. Actual provider transaction charges and applicable taxes may apply to future purchases. Android has no web checkout. Review Google Play billing eligibility before enabling any digital purchase.
