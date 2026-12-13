# Filing Desk India — Financial Data Research & Licensing Progress

- **Branch:** `gemini/financial-data` (merged `origin/main` `8be2d79` after [PR #3](https://github.com/tasmay1/filing-desk-india/pull/3) merged at `ddd8528`)
- **Worktree:** `C:\Users\LENOVO\.gemini\antigravity\scratch\filing-desk-india-data`
- **Last Updated:** `2026-12-13T16:45:00Z` (`2026-12-13 22:15 IST`)

## Task Status

| Task / Phase | Deliverable | Status | Summary / Counts |
| --- | --- | --- | --- |
| Task 1: IPO Database | `data/import/ipos.json` | Frozen (pending licensing) | 23 verified / 0 ready / 23 unresolved (no restricted data added) |
| Task 2: Corporate Filings | `data/import/filings.json` | Frozen (pending licensing) | 47 verified / 0 ready / 47 unresolved |
| Task 3: Financial News | `data/import/news.json` | Reconciled | 46 verified / **7 strictly cleared** (owner-reviewed English PIB PRIDs) / **39 separated in `unresolved_permissions`** |
| Task 4: Economic Calendar | `data/import/economic-calendar.json` | Reconciled | 41 verified / **6 strictly cleared** (1 PIB PRID `2336762` + 2 Fed FOMC + 3 Jan 2027 BLS) / **35 separated in `unresolved_permissions`** |
| Task 5: Source Licensing Registry | `data/import/source-registry.json` | Updated (`39` sources) | `5` baseline approved (unchanged) / `29` pending / `5` denied; 4-way rights separated |
| Task 6: Licensing Alternatives & Outreach | `PERMISSION_REQUESTS.md` | Completed | Matrix, `₹0` open data, `0` free commercial widgets verdict, PSU vs private terms, 6 outreach emails |
| Task 7: Final Handover & PR Sync | `DATA_HANDOFF.md` | Updated | Cleared vs restricted split, licensing evidence, `0` free widgets verdict, embedded email appendix, `origin/main` (`8be2d79`) sync |

## Baseline & Licensing Checks Completed

- Audited live terms/policies: SEBI `website-policy.html`, RBI `Disclaimer.aspx` (incl. internal-link ban without written permission & `helpdoc@rbi.org.in`), PIB `3604_2_CopyrightPolicy.aspx?lang=1&reg=3`, OGD `terms-of-use` / `/Godl` / `eight-core-industries`, MoSPI `esankhyiki.mospi.gov.in`, World Bank `terms-conditions/datasets` (`CC BY 4.0`) + API v2, U.S. Treasury Fiscal Data API (`Public Domain`), `The IPO List` `terms-of-service` Sec 4 & `editorial-policy`, PSU copyright policies (`BHEL`, `POWERGRID`, `GAIL`), RTA terms (`KFinTech`, `MUFG Intime`), and TradingView / Finnhub / Investing.com / FRED / IMF restrictions.
- Moved all unreviewed/internal-link/DB-blocked RBI records (`15` news, `3` calendar), unverified `eaindustry.nic.in` event (`1`), multi-agency Fed rules (`2`), and unreviewed PIB/Fed/BLS batches out of `publication_ready` into `unresolved_permissions`.

## Next Action

All datasets validated (`validate_datasets.py`), credential checks passed (`node scripts/secrets.mjs`), and `origin/main` (`8be2d79`) merged cleanly onto `gemini/financial-data` passing `scripts/check-handoff.mjs` with zero warnings. Branch pushed cleanly for a follow-up PR (`main...gemini/financial-data`) after PR #3's merge at `ddd8528`.
