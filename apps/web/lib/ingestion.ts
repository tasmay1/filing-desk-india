import { blsFeed } from "./bls";
import { nonCommercialStage } from "./widgets";
import "server-only";
import { indiaProvider } from "./india";
import { boardFeed, boardMetadata } from "./board";
import { service } from "./service";
import { parseRecord, resource } from "./editor";
import { dailyFeed, readFeed, type Format } from "./feed";
import { summarize } from "./newsroom";
import { normalizeQuote } from "./providers";
type Job = {
  id: string;
  lease_id: string;
  endpoint: string;
  source_id: string;
  format: Format;
  kind: string;
};
const conflicts: Record<string, string> = {
  news: "dedupe_key",
  quotes: "symbol,source_id,observed_at",
  ipos: "slug",
  filings: "dedupe_key",
  calendar: "source_id,source_event_key",
};
function prepare(job: Job, input: Record<string, unknown>) {
  const spec = resource(job.kind);
  if (!spec || !Object.hasOwn(conflicts, job.kind))
    throw Error("UNKNOWN_FEED_KIND");
  const item = job.kind === "quotes" ? normalizeQuote(input) : input,
    form = new FormData();
  for (const field of spec.fields) {
    const value = item[field.key];
    if (value == null) continue;
    if (field.type === "json") form.set(field.key, JSON.stringify(value));
    else if (field.type !== "checkbox" && typeof value !== "object")
      form.set(field.key, String(value));
  }
  form.set("source_id", job.source_id);
  form.delete("verified_at");
  if (job.kind === "news") {
    form.set("status", "draft");
    form.delete("published_at");
    form.delete("correction_note");
    if (!form.get("source_published_at"))
      throw Error("MISSING_ORIGINAL_TIMESTAMP");
  }
  const parsed = parseRecord(job.kind, form);
  if (job.kind === "news") parsed.collected_at = new Date().toISOString();
  return parsed;
}
export async function collectFeeds() {
  // Production without monetization runs the same scoped, summary-free collection as beta.
  const beta = nonCommercialStage(process.env.DEPLOYMENT_STAGE);
  const scopedBeta =
    beta &&
    process.env.BOARD_RSS_ENABLED === "true" &&
    process.env.FEED_ALLOWED_HOSTS === "www.federalreserve.gov";
  // Scoped beta never sends feed items to Gemini (summaries run only outside it),
  // so the beta AI switch, which serves the admin extraction assistant, does not pause it.
  if (beta ? !scopedBeta : process.env.COLLECTION_ENABLED !== "true")
    return { state: "paused", processed: 0 };
  const db = service();
  if (!db) throw Error("SERVICE_UNCONFIGURED");
  const { data, error } = await db.rpc("claim_feed_jobs");
  if (error) throw Error("JOB_CLAIM_FAILED");
  const jobs = (data ?? []) as Job[];
  const results = await Promise.all(
    jobs.map(async (job) => {
      let failure: string | null = null;
      try {
        const calendar = job.endpoint === blsFeed;
        if (
          calendar &&
          (!scopedBeta ||
            job.format !== "ics" ||
            job.kind !== "calendar" ||
            process.env.BLS_CALENDAR_ENABLED !== "true")
        )
          throw Error("CALENDAR_DISABLED");
        const india = indiaProvider(job.endpoint);
        if (india && (!scopedBeta || process.env.INDIA_RSS_ENABLED !== "true"))
          throw Error("INDIA_FEED_DISABLED");
        if (scopedBeta) {
          if (
            !calendar &&
            ((!india && job.endpoint !== boardFeed) ||
              job.format !== "rss" ||
              job.kind !== "news")
          )
            throw Error("OUTSIDE_BETA_SCOPE");
          const { data: source } = await db
            .from("sources")
            .select("id")
            .eq("key", calendar ? "bls_schedule" : (india ?? "fed"))
            .eq("id", job.source_id)
            .eq("is_enabled", true)
            .eq("public_display_allowed", !india)
            .eq("authorization_status", "approved")
            .eq("ai_allowed", false)
            .maybeSingle();
          if (!source) throw Error("SOURCE_APPROVAL_REQUIRED");
        }
        const feed = await readFeed(job.endpoint, job.format);
        const records =
          india || calendar
            ? feed.map((lead) => ({ ...lead, source_id: job.source_id }))
            : (scopedBeta ? boardMetadata(feed) : feed).map((item) =>
                prepare(job, item),
              );
        if (records.length) {
          const { data: active } = await db
            .from("feed_jobs")
            .select("id")
            .eq("lease_id", job.lease_id)
            .eq("enabled", true)
            .maybeSingle();
          if (!active) throw Error("LEASE_CHANGED");
          const query = db
            .from(india ? "india_source_leads" : resource(job.kind)!.table)
            .upsert(records, {
              onConflict: india ? "source_url" : conflicts[job.kind],
              ignoreDuplicates: true,
              defaultToNull: false,
            });
          if (!india && job.kind === "news") {
            const { data: inserted, error } = await query.select(
              "id,headline,summary,source_url,updated_at",
            );
            if (error) throw Error("INVALID_FEED_RECORD");
            // Bound calls per invocation. The database reserves quota before every outbound call.
            if (!scopedBeta)
              for (const draft of (inserted ?? []).slice(0, 3))
                await summarize(db, draft);
          } else if ((await query).error) throw Error("INVALID_FEED_RECORD");
        }
      } catch (e) {
        failure =
          e instanceof Error &&
          /^(?:[A-Z_]{1,60}|FEED_HTTP_[0-9]{3})$/.test(e.message)
            ? e.message
            : "COLLECTION_FAILED";
        console.error(
          JSON.stringify({ event: "feed_failed", job: job.id, code: failure }),
        );
      }
      const done = await db.rpc("finish_feed", {
        p_lease: job.lease_id,
        p_error: failure,
      });
      // Only stop the original daily job after two consecutive failed attempts.
      // Do not touch a newer lease, an edited endpoint or a recovered job.
      if (failure && done.data === true && dailyFeed(job.endpoint)) {
        const { error: pauseError } = await db
          .from("feed_jobs")
          .update({ enabled: false })
          .eq("id", job.id)
          .eq("source_id", job.source_id)
          .eq("endpoint", job.endpoint)
          .is("lease_id", null)
          .gte("failures", 2);
        if (pauseError)
          console.error(
            JSON.stringify({ event: "feed_pause_failed", job: job.id }),
          );
      }
      return !failure && !done.error && done.data === true;
    }),
  );
  const processed = results.filter(Boolean).length;
  return {
    state: processed === jobs.length ? "complete" : "partial",
    processed,
    claimed: jobs.length,
  };
}
