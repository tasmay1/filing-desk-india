# Filing Desk India launch steps

## Open the private staging site

1. Open the [Railway web service](https://railway.com/project/5aaf29f5-66bd-411c-be66-795284e11358/service/433234ed-c5f5-42cb-aa95-691cd394af67?environmentId=3463ef36-74de-4ea8-9ac2-6e33b2b52689). Choose **staging → web → Variables**. Reveal `STAGING_PASSWORD` privately.
2. Visit [Filing Desk India staging](https://web-staging-0695b24d.up.railway.app). Enter **review** in the browser username field and the value from Railway as the password. This opens the review site. Personal accounts and admin access have separate sign-ins.
3. Expect empty financial sections until an editor has reviewed the records and permissions. Drafts are private. Never paste a password, token, one-time code, API key or backup code into a chat or commit.

## Set up authentication

1. In [Supabase URL Configuration](https://supabase.com/dashboard/project/abqnflbykuoytalagqcu/auth/url-configuration) use the following Site URL for staging.

   `https://web-staging-0695b24d.up.railway.app`

   Add these two exact Redirect URLs.

   - `https://web-staging-0695b24d.up.railway.app/auth/callback`
   - `https://web-staging-0695b24d.up.railway.app/auth/callback?type=recovery`

2. Open [Cloudflare Turnstile](https://dash.cloudflare.com/1e31109eae2bf34cf2daaae36149eea5/turnstile), select **Filing Desk India staging** and copy its secret directly into Supabase → Authentication → Attack Protection → CAPTCHA → Turnstile. Save and enable protection. The matching site key is already on Railway. Use separate production settings at launch.
3. In [Resend Domains](https://resend.com/domains), verify a sending subdomain of a domain you control. A personal Gmail address can receive replies but cannot authorize DNS or SMTP for gmail.com. The Railway hostname covers the website only. Add only the DNS records Resend issues, then follow the [SMTP instructions](DEPLOYMENT.md#supabase). The default Supabase sender is limited to authorized team addresses. Leave public registration closed to visitors until delivery and recovery work. Do not buy a domain or upgrade a plan without approval.
4. Use [Profile](https://web-staging-0695b24d.up.railway.app/profile) to register the owner, confirm the email, sign in and set up a TOTP authenticator. Confirm the account identity in Supabase before using the [single-account role grant](DEPLOYMENT.md#supabase). Test an ordinary account separately, including confirmation, sign-out, recovery, deletion and denial of staff access.

## Finish content and publishing setup

- The supplied editorial email is saved in the hosted public contact setting. Confirm it receives corrections. Under Admin → Plans and costs enter the publisher's legal name, business address, grievance officer and grievance email. Confirm jurisdiction and data retention periods and review the policy text before release.
- Review the two private Federal Reserve items in Admin → Newsroom → Draft. The RSS descriptions repeat the titles. Check the original releases, prepare original reporting, attribute sources, verify dates and complete editorial review. Review [Indian release links and source permissions](SOURCE_PERMISSIONS.md). Supply authorized prospectus-backed IPO evidence, including minimum lots, dates and registrar links. Approve each record independently. Do not publish imported headlines as finished reporting.
- For authorized automated collection, copy a project-specific server secret from [Supabase API Keys](https://supabase.com/dashboard/project/abqnflbykuoytalagqcu/settings/api-keys) directly into the Railway staging web service as `SUPABASE_SERVICE_ROLE_KEY`. Apply the change. Never prefix it with NEXT_PUBLIC. This key bypasses row security. Use a dedicated key for rotation and protect access. Manual editorial work does not require it. Follow [Scheduler](SCHEDULER.md) before enabling imports. The staging cron secret already matches the Worker configuration and must stay private.
- Confirm a real backup and restoration drill, review the [remaining release checks](PRODUCTION_CHECKLIST.md) and approve the precise release revision only after review. Set up Search Console on the final production origin and submit its sitemap once public. Google sign-in, AI, licensed prices and billing are optional. Keep paid features and ads disabled unless separately approved.
