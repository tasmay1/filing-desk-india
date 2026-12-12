# Data sources and collection

No live financial provider is configured in this revision. Official institutional websites and exchange releases can be candidates for review, but public accessibility alone does not grant commercial display or redistribution rights.

## Source record

An administrator records the source identity, reliability, permission reference, expiry, public display permission and enabled state. Publication requires an approved official or licensed source with active permission. Disabling a source withdraws its records from anonymous reads on the next request.

Preserve original URLs, publication and verification timestamps. Financial news summaries must be original. News collection imports drafts and does not reproduce licensed articles automatically.

## Feed contract

Scheduled collection supports approved HTTPS JSON endpoints with this shape.

```json
{
  "items": [
    {
      "headline": "Original headline",
      "slug": "unique-slug",
      "summary": "Original summary",
      "category": "economy",
      "source_url": "https://licensed.example/announcement",
      "dedupe_key": "provider-unique-id"
    }
  ]
}
```

Use the fields declared in `apps/web/lib/editor.ts` for each resource. Supported feed kinds are news, ipos, filings, calendar and subscriptions. The configured job supplies its source ID. News status is forced to draft and verification fields are removed from imported records.

Uniqueness uses the news or filing dedupe key, IPO slug, calendar source/event key, or subscription source/IPO/observed time. Duplicate records are ignored, preserving an editor's existing work. Corrections and provider updates require editorial reconciliation in this version.

A feed is limited to 100 items and 2 MB per request. The collector honors configured intervals and exponential retry backoff. Configure `FEED_ALLOWED_HOSTS` with exact licensed hostnames and verify provider rate limits before enabling jobs.

## Restricted modules

GMP, real-time market feeds, licensed exports and sponsored integrations require independent review. Market records carry real-time, delayed or end-of-day frequency and an observed time. Missing authorized data is displayed as unavailable.
