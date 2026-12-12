# Private editorial batches

Use a local JSON array in a protected directory outside the repository. Run `umask 077` then `node scripts/editorial-import.mjs /private/review.json > /private/review.sql`. Review the transaction before running it through the Supabase SQL editor on the intended project. Use at most 500 rows per file. This does not send data to a model, modify rights or publish. A trusted operator must check the primary documents and authorization. Never paste raw third-party SQL or credentials.

All records need `type`, `title`, an HTTPS `url` and a registered `source` matching the official host. Dates use YYYY-MM-DD. Use the JSON property names below.

| Type | Additional fields |
| --- | --- |
| news | date, category (slug), summary, impact. Optional detail and company. PIB needs an individual PRID. This workflow labels assisted drafts. |
| event | date, region (india or international), key (stable slug for series and reference period). Optional time in IST HH:MM and importance high. Leave time out for date-only items. |
| ipo | source issues, slug, segment (mainboard or sme), open, close, asOf, registrar, exchange, description, rhp (SEBI PDF), references (array of objects with positive PDF page number, topic and excerpt in your own words). |

Duplicate evidence is skipped. An untouched RSS shell can receive its original write-up. Existing edits are preserved. Review conflicts, amended notices and rescheduled events manually. Before and after import count drafts, unresolved IPOs and dates, compare source identities and query with anonymous access. Stop on unexpected visibility. Keep incomplete, disallowed or superseded sources on hold. Final publication requires documented rights and an MFA editor. Use future publication time only after approval. PR [#1](https://github.com/tasmay1/filing-desk-india/pull/1) and both original review documents remain the audit trail for batch 1ff9c00.
