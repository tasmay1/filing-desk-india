# Market widget review · 13 December 2026

| Widget | Official source | Public state | Conditions and limits |
|---|---|---|---|
| TradingView charts, ticker tape, overview and screeners | https://www.tradingview.com/widget-docs/ | Disabled | Free embeds do not establish unrestricted commercial publishing. Country/exchange entitlement and actual delay are unconfirmed. |
| Stock heatmap | https://www.tradingview.com/widget-docs/widgets/heatmaps/stock-heatmap/ | Disabled | No confirmed India universe, eligible symbols, delay or commercial allowance. |
| Asia Pacific market widget | https://www.tradingview.com/widget-docs/markets/asia-pacific/ | Disabled | Configurator availability is not a commercial license or proof of current support. |
| Policies | https://www.tradingview.com/policies/ | Review required | Recheck widget terms and market-data display conditions before enabling. |

Reviewed 13 Dec 2026. Incoming source registry explicitly denies public TradingView use. Existing Markets notices remain. No widget data is extracted, stored or redistributed. No paid market feed was added.

## ipos.markets IPO data · 13 December 2026

The rendered [API docs](https://ipos.markets/api-docs) and [data directory](https://ipos.markets/data) describe MIT-licensed curation, attribution to ipos.markets, public JSON, and a five-minute edge cache. The directory and manifest identify NSE, BSE, SEBI and registrars as upstream owners. The documentation does not establish that the upstream data can be sublicensed for commercial display, automated collection, snapshot retention or redistribution through an app or API. The provider record remains pending. One-time contract inspection did not import any financial records.

- The catalog and issue-detail JSON supply Mainboard and SME offer stages, dates, bands, and size and lot fields where available. Catalog sync prioritizes the last 45 days and scheduled issues. It keeps existing editorial records and skips identifier or exact issuer/date collisions.
- The subscription API documents QIB, NII, RII, employee, policyholder and shareholder codes. Small and Big HNI are not documented as standard separate categories, and are displayed only when explicit small/big codes are supplied. Missing lot size, issue size, allotment and listing dates remain blank.
- An exact overall multiple requires the net public offer. A lower bound is labeled ≥ and excluded from exact rankings and trend charts. Partial consolidated books and exchange-only slices are skipped. The collector skips books without an unambiguous observation timestamp.
- Store the documented permission scope in the MFA-protected ipos.markets source record before enabling collection. Catalog permission must cover automated collection, commercial display and downstream app/API redistribution. Subscription history requires its own retention authorization. The release uses the existing Railway and Cloudflare services. Leave the Railway `IPO_MARKETS_COLLECTION_ENABLED` and the worker's `IPO_MARKETS_ENABLED` off until approval. Once approved, deploy the scheduler update using the existing secret and origin. The newsroom cadence is independent.
