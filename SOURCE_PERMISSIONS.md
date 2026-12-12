# Source review register

Reviewed 12 December 2026. The hosted register has nine sources. Seven Indian candidates are disabled. Two US government sources have narrow approval for public-domain facts. All third-party media, seals, endorsement, scraped quotes, third-party AI and unreviewed article publication are excluded.

- [BLS reuse policy](https://www.bls.gov/opub/copyright-information.htm) permits public-domain schedule facts. Fourteen release entries were checked against [December 2026](https://www.bls.gov/schedule/2026/12_sched.htm) and [January 2027](https://www.bls.gov/schedule/2027/01_sched.htm). Cite BLS and reconfirm changes each month. No photography.
- [Board disclaimer](https://www.federalreserve.gov/disclaimer.htm) allows copying unmarked Board materials with attribution. Only [official monetary release](https://www.federalreserve.gov/feeds/press_monetary.xml) titles, links and source times for private review, plus [FOMC dates](https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm) for public display, have been cleared here. Eight tentative two-day 2027 meetings, including the October strategy meeting, were checked. The release feed parsed into 15 distinct records. Exclude external authors, photos, trademarks and any separately marked material. Check each item individually before any publication.

### Indian source follow-up

| Provider | Endpoint and observed result | Evidence and action before use |
| --- | --- | --- |
| Press Information Bureau | [RSS](https://www.pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3) redirected to a different language and region, then served XML | [Copyright policy](https://www.pib.gov.in/content/137_2_CopyrightPolicy.aspx) discusses free accurate reproduction, attribution and obtaining departmental or rights-holder authority. Resolve the language, canonical link and commercial scope in writing. |
| RBI | [Press RSS](https://www.rbi.org.in/pressreleases_rss.xml) returned XML with individual links and timestamps missing an explicit time zone | [Copyright policy](https://www.rbi.org.in/Scripts/Disclaimer.aspx) requires accurate, unmodified reproduction with attribution and excludes third-party material. Confirm automation and summary rights. |
| SEBI | [RSS candidate](https://www.sebi.gov.in/sebirss.xml) returned XML with a 60-minute TTL on recheck | Respect the TTL and verify the current feed, subscription rights, archive terms and rate limits directly. No automated fallback. |
| SEBI public issues | [Offer document listing](https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=3&ssid=15&smid=10) returned 200 on recheck | Verify individually dated DRHP, RHP and issuer or registrar links. Listing rights do not establish PDF reuse rights. |
| Finance Ministry | [Ministry](https://finmin.gov.in/) returned 503 here | Confirm department-specific PIB or authorized APIs and commercial scope. |
| MoSPI | [Site](https://www.mospi.gov.in/) returned a JavaScript page | Ask for an approved release calendar feed and revision rules. No verified feed. |
| Federal Reserve Board | [Press RSS](https://www.federalreserve.gov/feeds/press_all.xml) returned XML. A local parser checked 20 entries without storing them. | [Board policy](https://www.federalreserve.gov/disclaimer.htm) generally permits distribution of Board public-domain material with citation. Screen joint releases, third-party material and trademarks separately. No permission inferred for AI services. |
| Infosys investor relations | [Issuer newsroom](https://www.infosys.com/newsroom/press-releases.html) returned HTML | [Terms](https://www.infosys.com/terms-of-use.html) grant limited rights. Request written syndication and processing rights. Repeat for each issuer. |

## Indian source checks on 12 December 2026

The [RBI RSS guide](https://www.rbi.org.in/Scripts/Rss.aspx) identifies press releases as an RSS offering. The two references below were matched to the RBI pages by date, title and link. These are source leads for editorial review. Their RSS timestamps have no UTC offset and are preserved verbatim. The importer requires an unambiguous instant and rejected these entries. Neither was published, sent to Gemini or assigned an inferred time zone.

| Official reference | Unmodified RSS pubDate | Evidence still needed |
| --- | --- | --- |
| [RBI release 2026-2027/1547](https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64025) | Mon, 23 Nov 2026 16:30:00 | Time zone and authorization for intended use |
| [RBI release 2026-2027/1548](https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64026) | Mon, 23 Nov 2026 16:35:00 | Time zone and authorization for intended use |

The [Bajaj Housing Finance offer-document page](https://www.bajajhousingfinance.in/offer-documents) presents access and distribution restrictions. No certification was made and no document behind that notice was accessed. Do not infer IPO data from generic investor relations pages. Obtain the applicable public prospectus and reuse rights before entering offer figures.

## Operating procedure

1. An MFA-verified administrator opens Source permissions. Record the official URL, reliability, contract reference, approved use, expiry in UTC, and the provider minimum interval. Store contracts separately. Do not paste credentials or signed URLs into these fields.
2. Confirm storage, summarization, commercial display and any distribution via the public API. The commercial display control is public_display_allowed. A source must also be approved and enabled. Confirm use by a third-party AI service separately, including the free tier's provider data-use terms. Set ai_allowed and ai_reference only after that review.
3. Verify the exact HTTPS host and endpoint with the provider. Set FEED_ALLOWED_HOSTS on the web service, then create a disabled job. Test the provider-specific schema, units, original timestamps and licence scope in an isolated environment. For self-authored coverage use the manual workflow with documented reporting and display rights.
4. Enable only the approved job after those checks. Source or job settings show last success, failure and lease information. Disabling a source withdraws its records from new public queries. Review expiry monthly and before renewal. Immediately stop the worker and collection on revocation, review retained copies, backups and any required purge.
5. Verify the original document, publication time, links, figures, category, company context and summary before publication. Do not publish imported text verbatim without rights. AI assistance never substitutes for editorial verification.

## TradingView review

[Section 3 of the provider terms](https://www.tradingview.com/policies/) calls for a separate agreement for commercial usage. The [Asia Pacific directory](https://www.tradingview.com/widget-docs/markets/asia-pacific/) lists BSE stocks, indices and futures as end of day, MSEI stocks as real time and NCDEX futures and indices as delayed. NSE was absent from that directory.

| Individual symbol checked | Public symbol URL status | Widget assessment |
| --- | --- | --- |
| BSE:SENSEX | 200 | Index candidate, EOD only |
| BSE:RELIANCE | 200 | Equity candidate, EOD only |
| BSE:TCS | 200 | Equity candidate, EOD only |
| BSE:INFY | 200 | Equity candidate, EOD only |
| NSE:NIFTY | 200 | Excluded, widget availability unconfirmed |
| NSE:BANKNIFTY | 200 | Excluded, widget availability unconfirmed |
| NSE:RELIANCE | 200 | Excluded, widget availability unconfirmed |

Only HTTP accessibility was checked for symbol pages and the ten official embed scripts. No data extraction or redistribution. Each combination still needs provider confirmation and visual inspection, including third-party cookies, timing labels and attribution. Only after written permission, use a protected staging instance with TRADINGVIEW_APPROVED=true and separate comma-separated TRADINGVIEW_WIDGETS and TRADINGVIEW_SYMBOLS allowlists. Market-wide widgets including global groups, the US heatmap, screener, news and events need approval for everything they expose. The public beta and production reject all embeds. No recommendation widget is registered.
