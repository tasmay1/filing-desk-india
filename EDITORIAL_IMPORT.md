# Editorial intake

Keep research files private. Do not execute SQL supplied with a research bundle. Review DATA_HANDOFF.md, DATA_PROGRESS.md, the source registry, licence scope and evidence before submitting records. A source flag is necessary but does not establish that a particular document may be reused. Leave restricted content out.

1. Run `node scripts/editorial-import.mjs /private/review.json` for a schema-only check. This no longer emits privileged SQL or accepts a service credential.
2. An MFA administrator opens /admin/imports and pastes the verified JSON array, no more than 500 items or 750 KB. Use Dry run. A database subtransaction exercises the inserts and rolls them back, retaining an audit summary. Review the count and error code.
3. Within 30 minutes submit the same array for import. The RPC rechecks MFA, source permission, expiry, host and evidence. All inserts remain private. A blocked record aborts the entire batch. A different date for an existing event key requires a reviewed revision. Existing records are never overwritten.
4. Inspect each draft against its evidence in the editor. Supply publication and verification timestamps and source time as appropriate. Use the existing approval process. Confirm anonymous access after approval and inspect the source links. Never auto-approve a draft.
5. Roll back a batch using its history entry. Only untouched private inserts are removable. For edited or published items use editorial correction or retraction with a reason. Keep the audit history.

Use exact source registry keys and canonical HTTPS URLs. All rows require type, title, source, url, verified (boolean true) and checkedAt (actual evidence review time in UTC, YYYY-MM-DDTHH:mm:ssZ). No publication status, database UUID or rights fields are accepted. Document dates use YYYY-MM-DD.

| Type | Required fields | Optional fields |
| --- | --- | --- |
| news | date, category, summary, impact | detail, company |
| event | date, region (india or international), stable key | time (HH:MM IST, omit if unknown), importance (high, medium or low) |
| filing | company, category, summary, announcedAt (UTC) | symbol, sector |
| ipo | SEBI issues source, slug, segment (sme or mainboard), open, close, tentative (boolean), description, exchange, registrar, rhp (SEBI PDF), references (page, topic and original excerpt per item) | document set to RHP in each reference |

The IPO path remains blocked when the issues registry entry lacks active permission. Additional datasets require mapping after receipt. This workflow does not modify the research branch or collect data.

## Scheduled agent intake

The owner chose to let an hourly scheduled agent add AI-drafted news without manual imports.

- `filing_private.agent_import(jsonb)` accepts up to 50 `news` records in the format above. It is not exposed through the API; only the database owner role can execute it (the operator's direct database connection). Anonymous, authenticated and service-role callers are refused.
- It applies the same source permission, AI permission and reference, host, PIB release format, length, date and dedupe rules as `import_editorial`. Invalid records are reported individually and skipped; valid ones still import. Every run is logged in `editorial_batches` as `agent_import` with no user actor.
- While the `agent_auto_publish` feature flag is off (default), records land as private AI drafts for normal review. While it is on, they publish immediately with `published_by_agent`, and the article page shows an "AI-drafted ... without editor review" label.
- To stop automatic publication, turn `agent_auto_publish` off. Retract any published item through the editor with a correction reason; the audit history is kept.

## Scheduled agent IPO details

The owner asked for the hourly agent to keep IPO pages current.

- `filing_private.agent_ipo_upsert(jsonb)` accepts up to 50 `ipo_update` records. Like `agent_import`, only the database owner role can execute it.
- Record keys: `type` (`ipo_update`), `source`, `url`, `verified` (true), `checkedAt` (UTC, within 24 hours), `company`, `segment` (`mainboard` or `sme`), `open`, `close`. Optional keys: `allotment`, `listing`, `priceLow`, `priceHigh`, `lotSize`, `issueSizeCrore`, `freshIssueCrore`, `offerForSaleCrore`, `registrar`, `exchange`, `description` and `tentative` (boolean). Grey market premium and other keys are rejected.
- The source must be approved, with AI permission and a reference, and the URL must use that source's host. Amounts are given in crore and stored in rupees. Status is derived from the dates.
- An IPO is matched by source URL, or by company name (ignoring case and "Limited"/"Ltd") with an open date within 31 days. The function updates only IPOs created by the same source. IPOs from any other source, such as SEBI public issues, are skipped and reported. Fields omitted from a record keep their stored values.
- While `agent_ipo_updates` is off (default), new IPOs stay private and published IPOs are not changed. While it is on, records are marked verified and appear on the IPO pages. Each run also refreshes statuses for that source's IPOs and is logged as an `agent_ipo` batch.

## Scheduled agent IPO detail fill

The owner asked for IPO pages to stop showing "Not supplied" for the registrar, lead managers, promoters, financials, strengths and risks.

- `filing_private.agent_ipo_details(jsonb)` accepts up to 50 `ipo_details` records. Only the database owner role can execute it.
- Record keys: `type` (`ipo_details`), `source`, `url`, `verified` (true), `checkedAt` (UTC, within 24 hours) and `slug` (an existing IPO page). Optional keys: `registrar`, `officialAllotmentUrl`, `leadManagers` and `promoters` (lists of 1-15 names), `financialsCrore` and `strengths`/`risks` (lists of 1-10 entries of 10-500 characters). Other keys are rejected.
- `financialsCrore` maps 1-6 periods (`"Mar 2026"`) to metrics in crore: `assets`, `totalIncome`, `revenue`, `ebitda`, `profitAfterTax`, `netWorth`, `reservesAndSurplus` and `totalBorrowing`. They are stored with a `₹ crore` unit.
- `officialAllotmentUrl` must be an https page on a registrar or exchange host: BSE, NSE, MUFG Intime/Link Intime, KFin, Bigshare, Skyline, Cameo, Purva, Maashitla or Integrated Registry.
- `strengths` and `risks` are accepted only from SEBI offer documents (source `issues`). That source needs AI permission with a reference first.
- It works on IPOs from any source, including SEBI public issues, but only fills empty fields. A stored value is never overwritten; a differing value is reported in `conflicts`. Each filled field is credited in `ipos.detail_sources` and shown on the IPO page with the source link and check date.
- While `agent_ipo_updates` is off, published IPOs are not changed. Runs are logged as `agent_ipo_details` batches.

Example record (from an IPO's page on The IPO List):

```json
{"type":"ipo_details","source":"the_ipo_list","url":"https://theipolist.in/ipo-details/<slug>","verified":true,
 "checkedAt":"2026-12-15T07:30:00Z","slug":"<filingdeskindia slug>","registrar":"<name>",
 "officialAllotmentUrl":"https://<registrar host>/...","leadManagers":["<name>"],"promoters":["<name>"],
 "financialsCrore":{"Mar 2026":{"totalIncome":0,"profitAfterTax":0}}}
```

## Subscription history (ipos.markets) · owner steps

The ipos.markets catalog and subscription sync is built but switched off. Subscription history appears on IPO pages only from this feed.

1. Licensing: [market data compliance](MARKET_DATA_COMPLIANCE.md) records that ipos.markets does not confirm rights for commercial display, automated collection or retention of the upstream NSE/BSE/registrar data. Confirm these with ipos.markets (and, if needed, the exchanges) first.
2. In the MFA-protected admin, record the permission text on the `ipos_markets` source: `ipo_catalog_rights`, `ipo_mobile_rights`, `ipo_subscription_rights` and `ipo_history_rights`. Then approve the source (authorization status, public display, enabled).
3. Railway (web service): set `IPO_MARKETS_COLLECTION_ENABLED=true`. The existing `CRON_SECRET` is reused.
4. Cloudflare scheduler: set `IPO_MARKETS_ENABLED = "true"` in `apps/scheduler/wrangler.toml` (with `SITE_ORIGIN` set) and deploy the worker. It calls `/api/jobs/ipo-markets` every five minutes.
5. Check: `select public.ipos_markets_public_subscription_status();` returns true, and `/api/jobs/ipo-markets` reports `complete` or `idle`.

Known limitation: the sync links subscription figures only to IPO rows it created itself. IPOs that already exist from another source, such as SEBI public issues (for example Govindah Nutrition), are skipped to avoid duplicates, so they will not show subscription history until a linking step is added.

