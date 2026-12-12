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

Use the fields declared in `apps/web/lib/editor.ts` for each resource. Supported feed kinds are news, ipos, filings, calendar, subscriptions and quotes. The configured job supplies its source ID. News status is forced to draft and verification fields are removed from imported records.

Uniqueness uses the news or filing dedupe key, IPO slug, calendar source/event key, subscription source/IPO/observed time or market symbol/source/observed time. Duplicate records are ignored, preserving an editor's existing work. Corrections and provider updates require editorial reconciliation in this version.

A feed is limited to 100 items and 2 MB per request. The collector honors configured intervals and exponential retry backoff. Configure `FEED_ALLOWED_HOSTS` with exact licensed hostnames and verify provider rate limits before enabling jobs.

## Restricted modules

GMP, real-time market feeds, licensed exports and sponsored integrations require independent review. Market records carry real-time, delayed or end-of-day frequency and an observed time. Missing authorized data is displayed as unavailable.


## Market observations

The quotes adapter accepts symbol, display_name, value, change_percent, currency, frequency and observed_at. Use plain decimal strings for exact transport. The supported frequencies are real_time, delayed and end_of_day. A missing change is shown as unknown. Each imported observation stays private until verified by an administrator. It must also have an active display permission and an observation time in the past.

The chart uses the latest source, currency and frequency for a symbol and orders actual loaded observations by time. The 30-minute, hour and day windows end at the most recent observation. All means all loaded points. The page does not infer missing observations or join unrelated providers. Range figures are local to the selected observations. They are not official session extremes.

The preview supplies deterministic fictional data only when the opt-in development flag is on. It labels calendar exports as demonstration events. Local editorial illustrations depict financial themes and places. They do not document an actual news event.
