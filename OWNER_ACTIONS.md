# Filing Desk India launch steps

## Open the public beta

[Open Filing Desk India](https://web-staging-0695b24d.up.railway.app). Browsing is password-free in beta. Private accounts require Supabase authentication. The staging password is retained only for rollback. Unverified feeds remain unavailable. See the [public beta runbook](PUBLIC_BETA.md).

## Set up authentication

1. In Supabase Authentication, disable **Allow new users to sign up**. Keep the invitation-only guard in place. In [Supabase URL Configuration](https://supabase.com/dashboard/project/abqnflbykuoytalagqcu/auth/url-configuration) use the following Site URL for staging.

   `https://web-staging-0695b24d.up.railway.app`

   Add these two exact Redirect URLs.

   - `https://web-staging-0695b24d.up.railway.app/auth/callback`
   - `https://web-staging-0695b24d.up.railway.app/auth/callback?type=recovery`

2. Open [Cloudflare Turnstile](https://dash.cloudflare.com/1e31109eae2bf34cf2daaae36149eea5/turnstile), select **Filing Desk India staging** and copy its secret directly into Supabase → Authentication → Attack Protection → CAPTCHA → Turnstile. Save and enable protection. The matching site key is already on Railway. Use separate production settings at launch.
3. In [Resend Domains](https://resend.com/domains), verify a sending subdomain of a domain you control. A personal Gmail address can receive replies but cannot authorize DNS or SMTP for gmail.com. The Railway hostname covers the website only. Add only the DNS records Resend issues, then follow the [SMTP instructions](DEPLOYMENT.md#supabase). The default Supabase sender is limited to authorized team addresses. Leave public registration closed to visitors until delivery and recovery work. Do not buy a domain or upgrade a plan without approval.
4. After verifying email delivery, invite the owner through Supabase Authentication → Users. Accept the invitation, confirm the email and set up TOTP on [Profile](https://web-staging-0695b24d.up.railway.app/profile). Confirm the account identity in Supabase before using the [single-account role grant](DEPLOYMENT.md#supabase). Test an ordinary account separately, including confirmation, sign-out, recovery, deletion and denial of staff access.

## Finish content and publishing setup

- The supplied editorial email is saved in the hosted public contact setting. Confirm it receives corrections. Under Admin → Plans and costs enter the publisher's legal name, business address, grievance officer and grievance email. Confirm jurisdiction and data retention periods and review the policy text before release.
- Review private Federal Reserve items in Admin → Newsroom → Draft. The RSS descriptions repeat the titles. Check the original releases, prepare original reporting, attribute sources, verify dates and complete editorial review. Review [Indian release links and source permissions](SOURCE_PERMISSIONS.md). Supply authorized prospectus-backed IPO evidence, including minimum lots, dates and registrar links. Approve each record independently. Do not publish imported headlines as finished reporting.
- The [scheduler runbook](SCHEDULER.md) describes the beta exception for Board metadata and the emergency pause. Keep general collection and AI off. Never place the matching scheduler secrets in chat or source control.
- Confirm a real backup and restoration drill, review the [remaining release checks](PRODUCTION_CHECKLIST.md) and approve the precise release revision only after review. Set up Search Console on the final production origin and submit its sitemap once public. Google sign-in, AI, licensed prices and billing are optional. Keep paid features and ads disabled unless separately approved.
