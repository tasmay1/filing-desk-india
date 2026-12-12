# Owner actions · 13 December 2026

[Public beta](https://web-staging-0695b24d.up.railway.app/) · [Current progress](TASKS.md)

1. **Confirm identity and email.** Supabase accepted the first owner invitation on 13 December. Check your inbox and spam folder. Accept only your own invitation, set a unique password at [Profile](https://web-staging-0695b24d.up.railway.app/profile), enroll TOTP and verify the code. Check the confirmed UUID and use the [single-account grant](DEPLOYMENT.md#supabase) only after verified TOTP. Keep signups off. Finish the exact redirects, email templates, Turnstile and sender steps below. Test recovery with the owner account.
2. **Review evidence.** Check 15 original drafts, 7 IPOs and 25 Indian dates against the latest official notices. Obtain necessary display permissions, correct time-sensitive text and approve items individually. Provide remaining Deep Research batches, confirmed allotment and listing evidence and any commercial market or filing grants. No unlicensed quotes or corporate syndication.
3. **Supply publisher and continuity details.** Confirm the editorial mailbox, publisher name, business address, jurisdiction, grievance officer and address, retention policy and legal review. Supply a verified public backup fingerprint and protected offsite destination, arrange managed recovery and rehearse restoration. Check trial expiry and alerts. Keep indexing and full launch on hold.

## Set up authentication

1. In Supabase Authentication, disable **Allow new users to sign up**. Keep the invitation-only guard in place. In [Supabase URL Configuration](https://supabase.com/dashboard/project/abqnflbykuoytalagqcu/auth/url-configuration) use the following Site URL for staging.

   `https://web-staging-0695b24d.up.railway.app`

   Add these two exact Redirect URLs.

   - `https://web-staging-0695b24d.up.railway.app/auth/callback`
   - `https://web-staging-0695b24d.up.railway.app/auth/callback?type=recovery`

2. Open [Cloudflare Turnstile](https://dash.cloudflare.com/1e31109eae2bf34cf2daaae36149eea5/turnstile), select **Filing Desk India staging** and copy its secret directly into Supabase → Authentication → Attack Protection → CAPTCHA → Turnstile. Save and enable protection. The matching site key is already on Railway. Use separate production settings at launch.
3. In [Resend Domains](https://resend.com/domains), verify a sending subdomain of a domain you control. A personal Gmail address can receive replies but cannot authorize DNS or SMTP for gmail.com. The Railway hostname covers the website only. Add only the DNS records Resend issues, then follow the [SMTP instructions](DEPLOYMENT.md#supabase). The default Supabase sender is limited to authorized team addresses. Leave public registration closed to visitors until delivery and recovery work. Do not buy a domain or upgrade a plan without approval.
4. The first invitation has already been issued. For an expired invitation follow [the invitation procedure](DEPLOYMENT.md#supabase). Otherwise accept the existing invitation, confirm the email and set up TOTP on [Profile](https://web-staging-0695b24d.up.railway.app/profile). Confirm the account identity in Supabase before using the [single-account role grant](DEPLOYMENT.md#supabase). Test an ordinary account separately, including confirmation, sign-out, recovery, deletion and denial of staff access.


Use a Supabase invite template with a direct link to `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=invite` for server-side confirmation. In the recovery template use `type=recovery`. Only use the exact HTTPS beta origin. Never forward an invite link or OTP. Public registration remains closed even if the Auth provider signup toggle still needs to be disabled.

[Backup procedure](BACKUP.md) · [Source rights](SOURCE_PERMISSIONS.md) · [Schedule](SCHEDULER.md)
