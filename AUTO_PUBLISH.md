# Automatic publication (optional, off by default)

The owner asked for drafted news to go live without a manual paste-and-approve step. This path publishes AI-written **news** records straight to the public site, **without editorial review**. The MFA admin import and review flow in `/admin/imports` is unchanged and remains the default.

## How it works

1. The scheduled Claude routine drafts and validates a JSON batch as before (`scripts/editorial-import.mjs`).
2. It starts the **Publish editorial batch** GitHub Actions workflow on `main` with the batch as input (`gh api -X POST repos/tasmay1/filing-desk-india/actions/workflows/editorial-publish.yml/dispatches -f ref=main -f "inputs[batch]=$(cat batch.json)"`). The routine never sees a secret.
3. The workflow validates the batch again and POSTs it to `/api/jobs/editorial-publish` with `EDITORIAL_PUBLISH_SECRET`.
4. The route calls `public.auto_publish_editorial` with the service role. The database publishes only when **all** of these hold:
   - feature flag `auto_publish` is enabled;
   - the record's source has `auto_publish = true`, `ai_allowed = true`, an AI reference, an authorization reference and a current permission (`source_allowed`);
   - the record is `news`, verified within the last 24 hours, uses the source's host, and passes the same field checks as the admin import;
   - the URL (or PIB PRID) is not already in `articles` (otherwise it is skipped).
   One invalid record refuses the whole batch. Every attempt, accepted or refused, is written to `editorial_batches` (`action = auto_publish` or `error`, `actor` empty).
5. Published rows have `status = published`, `ai_generated = true`, `verified_at` = the record's `checkedAt`, and `source_published_at` = the source date at 00:00 IST.

Direct service-role writes still cannot publish imported articles. Only the audited function can.

## Owner steps to switch on (none done by Claude)

1. Review and merge this PR. Apply migration `20261215140000_auto_publish_editorial.sql` to production.
2. Generate a random secret of at least 32 characters. Store it as Railway variable `EDITORIAL_PUBLISH_SECRET` (web service) and GitHub repository secret `EDITORIAL_PUBLISH_SECRET`. Redeploy.
3. Opt in sources, e.g. `update public.sources set auto_publish = true where key in ('pib','rbi_notices','the_ipo_list');`
4. Enable the flag: `update public.feature_flags set enabled = true where key = 'auto_publish';`
5. Update the scheduled routine's prompt to dispatch the workflow instead of sending a file.

## Switching off

`update public.feature_flags set enabled = false where key = 'auto_publish';` stops everything immediately. Remove an article with the existing editor (status `retracted`).

## Risks the owner accepted

- No human checks facts, numbers or wording before readers see them. Errors in AI-written financial news go live and may be indexed.
- Publisher accountability, correction handling and Google News expectations in `COMPLIANCE.md` still apply.
- The workflow input limit (about 65 KB) caps a single run at roughly 20–30 records.
