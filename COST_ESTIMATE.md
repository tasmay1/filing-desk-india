# Monthly cost estimate

Planning date 12 December 2026. The target is ₹500 and the maximum is ₹1,500. Every purchase and paid billing change requires separate owner authorization. There is no paid provider fallback. The estimate assumes a small audience within free quotas. Verify the account dashboard and terms before any deployment.

| Service | Basis | Expected monthly cost |
| --- | --- | --- |
| [Supabase Free](https://supabase.com/pricing) | Confirmed Free. 500 MB database, 5 GB egress and 5 GB cached egress. Inactive projects can pause after one week. | ₹0 |
| [Railway Free](https://docs.railway.com/pricing/free-plan) | Connected workspace is on a no-paid-plan trial with $5 credit and $0 current bill at inspection. Current docs describe $5 of monthly resource usage, no card required, idle sleep after 5–10 minutes without outbound traffic, stop on exhaustion. Check actual account eligibility, region, usage and commercial terms. | ₹0 if eligible |
| [Cloudflare Workers Free](https://developers.cloudflare.com/workers/platform/limits/) | 100,000 requests per day and 10 ms CPU per Free invocation. 96 triggers daily at 15 minutes or 288 at five. Verify actual CPU in staging. | ₹0 |
| [Resend Free](https://resend.com/pricing) | 3,000 emails per month, 100 daily. A verified sender domain is required. Authentication mail only. | ₹0 within quota |
| [Gemini Developer API](https://ai.google.dev/gemini-api/docs/pricing) | Gemini 3.1 Flash-Lite Standard lists free inputs and outputs in the free tier. Off. Use an unbilled eligible project only. No recurring quota is guaranteed. | ₹0 |
| GitHub, basic logs and analytics | Existing private repository. Keep GitHub Actions within included minutes. No third-party tracking code. Use aggregate provider request counts if enabled. | ₹0 within quotas |

**Total target ₹0/month within free allowances.** This excludes a domain, professional review, paid backup storage, data licences and extraordinary usage. A service stopping on quota exhaustion is a real availability risk. The [Railway Hobby](https://docs.railway.com/pricing/plans) $5 monthly minimum alone would be about ₹450 at an illustrative ₹90 per dollar, before taxes or excess usage. No paid plan has been selected. Record actual INR invoices under admin expenses. These entries do not enforce provider charges.

## Controls

- Check Railway usage daily during launch. Keep a single web replica. Use free-only accounts and disable paid overages and automatic upgrades. Monitor CPU, memory, outbound traffic and build quotas. Recheck cost before raising frequency. Stop imports before hitting the service limit.
- Inspect Supabase Usage and database size weekly. Review at 350 MB and intervene by 425 MB. Watch egress from page loads, source documents, Auth and backups separately. Database size excludes file storage and transfer.
- Review the combined estimate at ₹350 and pause optional activity at ₹500. Escalate for explicit approval before any paid change. The dashboard shows manual costs, quota reservations and service readings independently.
- AI budget defaults to zero rupees and zero monthly requests. A zero rupee value permits only a free reservation when the monthly request limit is explicitly raised. The daily ceiling is 50 attempts in India. A paid Google project would invalidate the cost assumption. Never attach one.
