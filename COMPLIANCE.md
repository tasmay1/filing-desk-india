# Security and compliance

## Independent review before public launch

- Review applicable SEBI research, investment advice, promotions, sponsorship and regulated-entity association requirements.
- Review Indian digital news publishing obligations, publisher identity, grievance handling and editorial accountability.
- Review the Digital Personal Data Protection Act, implementing rules, applicability and timelines, processor agreements, retention, incident response and account deletion.
- Review financial data licenses for collection, commercial public display, derived summaries, storage and exports.
- Complete production privacy terms, public contact details, financial disclaimer, editorial and correction policies, consumer subscription terms and advertisement disclosures.
- Review consent requirements before enabling analytics, advertising or device notifications.
- Complete Razorpay, Google Play Billing, AdSense and AdMob approvals before activation. No purchase or paid service has been activated.

## Implemented controls

Row-level isolation, verified server-side account checks, administrator authorization, input validation, source permission checks, editorial revision history, audit logs, optimistic record updates, secure session-cookie settings, strict source links, basic browser security headers and a secret-protected scheduler endpoint are included.

Auth abuse protections and email limits depend on Supabase configuration. A public launch also needs host-level rate limits, monitoring, recovery exercises, secret rotation and an independent security review. The production CSP includes a per-request nonce and framing restrictions.

Account deletion cascades personal database rows. Provider logs and retained backups require a reviewed retention and erasure process. Calendar reminders are exported to the user's calendar. Push delivery is unconfigured.

The policy pages are development drafts. The operator must review them and supply its actual identity and contact details before public launch.

## Release review

The production response now includes per-request script nonces, framing and object restrictions, self-hosted assets, HSTS and a limited Turnstile origin. Inline styles remain allowed for the existing design. Browser sessions use secure HTTP-only SameSite cookies in production. Rate limiting is per web process. Enable upstream throttles on signup and login. The security advisor finding count is a point-in-time database observation and does not replace a security audit.

Before launch document real ownership, editorial responsibility, grievance handling, complaint timelines, correction procedures, processor obligations, consent choices, retention and cross-border processing. Do not publish names, credentials, addresses or response-time guarantees that have not been confirmed. Review the risk of a financial information service being treated as regulated advice. Advertising, subscription controls and sponsored assets require a separate approval. Do not represent the site as exchange-endorsed.

For Google News, provide an identifiable publisher, consistent bylines, original reporting, accurate publication and update dates, disclosure of sponsorship, accessible contacts, clean URLs and a correction channel. Review the [publisher policies](https://support.google.com/news/publisher-center/answer/6204050). Search Console submission and schema markup do not guarantee inclusion. Use aggregate service counts instead of audience tracking until a reviewed privacy configuration exists.

## Sandbox-only billing

Production checkout is disabled. Only in authenticated staging with explicit owner permission, a test-specific service key, RAZORPAY_TEST_ENABLED=true, rzp_test_ credentials, a unique webhook secret and matching test plan IDs may an MFA administrator use POST /api/payments/subscription?action=monthly or annual from the same origin. The actions status and cancel check the current user's test subscription. A registered test webhook at /api/payments/webhook checks the HMAC over the raw bytes, rejects invalid requests and guards duplicate and stale events in PostgreSQL. No live key or test entitlement grants premium access in production. Verify actual Razorpay test checkout, cancellation and renewal in the provider's sandbox before considering billing. The proposed ₹99 monthly and ₹999 annual prices are editorial controls and do not update provider plans. Ad placement preferences do not render ad tags.
