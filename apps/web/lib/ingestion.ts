import "server-only";
import { createClient } from "@supabase/supabase-js";
import { lookup } from "node:dns/promises";
import { isIP, BlockList } from "node:net";
import { parseRecord, resource } from "./editor";
type Job = {
  id: string;
  source_id: string;
  endpoint: string;
  kind: string;
  interval_minutes: number;
  failures: number;
};
const denied = new BlockList();
for (const [net, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.168.0.0", 16],
  ["100.64.0.0", 10],
  ["192.0.0.0", 24],
  ["198.18.0.0", 15],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const)
  denied.addSubnet(net, prefix, "ipv4");
async function readFeed(endpoint: string): Promise<Record<string, unknown>[]> {
  const url = new URL(endpoint),
    allowed = (process.env.FEED_ALLOWED_HOSTS ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.port ||
    isIP(url.hostname) ||
    !allowed.includes(url.hostname)
  )
    throw new Error("HOST_NOT_APPROVED");
  const addresses = await lookup(url.hostname, { all: true });
  if (
    !addresses.length ||
    addresses.some((a) => a.family !== 4 || denied.check(a.address, "ipv4"))
  )
    throw new Error("HOST_NOT_PUBLIC");
  // Exact licensed hosts are controlled by the operator. Redirects are rejected.
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(12000),
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("FEED_HTTP_ERROR");
  const reader = response.body?.getReader();
  if (!reader) throw new Error("EMPTY_FEED");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 2000000) {
      await reader.cancel();
      throw new Error("FEED_TOO_LARGE");
    }
    chunks.push(value);
  }
  const payload: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if (
    !payload ||
    typeof payload !== "object" ||
    !("items" in payload) ||
    !Array.isArray(payload.items) ||
    payload.items.length > 100
  )
    throw new Error("INVALID_FEED");
  return payload.items.map((v) => {
    if (!v || typeof v !== "object" || Array.isArray(v))
      throw new Error("INVALID_RECORD");
    return v as Record<string, unknown>;
  });
}
export async function collectFeeds() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return { state: "unconfigured", processed: 0 };
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.rpc("claim_feed_jobs");
  if (error) throw new Error("JOB_CLAIM_FAILED");
  const jobs = (data ?? []) as Job[];
  let processed = 0;
  for (const job of jobs) {
    const { data: run, error: runError } = await client
      .from("ingestion_runs")
      .insert({ job_id: job.id, status: "running", attempt: job.failures + 1 })
      .select("id")
      .single();
    if (runError) throw new Error("RUN_LOG_FAILED");
    try {
      const items = await readFeed(job.endpoint),
        spec = resource(job.kind);
      if (!spec) throw new Error("UNKNOWN_FEED_KIND");
      for (const item of items) {
        const form = new FormData();
        for (const f of spec.fields) {
          const value = item[f.key];
          if (value != null)
            form.set(
              f.key,
              f.type === "json"
                ? JSON.stringify(value)
                : f.type === "checkbox"
                  ? value === true
                    ? "on"
                    : ""
                  : String(value),
            );
        }
        form.set("source_id", job.source_id);
        form.delete("verified_at");
        if (job.kind === "news") {
          form.set("status", "draft");
          form.set("is_sponsored", "");
          form.set("is_breaking", "");
          form.delete("published_at");
        }
        const record = parseRecord(job.kind, form),
          conflict: Record<string, string> = {
            news: "dedupe_key",
            quotes: "symbol,source_id,observed_at",
            ipos: "slug",
            filings: "dedupe_key",
            calendar: "source_id,source_event_key",
            subscriptions: "ipo_id,source_id,observed_at",
          };
        const { error: writeError } = await client
          .from(spec.table)
          .upsert(record, {
            onConflict: conflict[job.kind],
            ignoreDuplicates: true,
          });
        if (writeError) throw new Error("INVALID_FEED_RECORD");
      }
      const results = await Promise.all([
        client
          .from("feed_jobs")
          .update({
            failures: 0,
            last_error: null,
            next_run_at: new Date(
              Date.now() + job.interval_minutes * 60000,
            ).toISOString(),
            lease_until: null,
          })
          .eq("id", job.id),
        client
          .from("ingestion_runs")
          .update({
            status: "succeeded",
            finished_at: new Date().toISOString(),
          })
          .eq("id", run.id),
      ]);
      if (results.some((r) => r.error)) throw new Error("JOB_UPDATE_FAILED");
      processed++;
    } catch (e) {
      const code =
        e instanceof Error && /^[A-Z_]+$/.test(e.message)
          ? e.message
          : "COLLECTION_FAILED";
      const delay = Math.min(
        86400,
        job.interval_minutes * 60 * Math.pow(2, Math.min(job.failures + 1, 10)),
      );
      await client
        .from("feed_jobs")
        .update({
          failures: job.failures + 1,
          last_error: code,
          next_run_at: new Date(Date.now() + delay * 1000).toISOString(),
          lease_until: null,
        })
        .eq("id", job.id);
      await client
        .from("ingestion_runs")
        .update({
          status: "failed",
          error_code: code,
          finished_at: new Date().toISOString(),
        })
        .eq("id", run.id);
    }
  }
  return { state: "complete", processed, claimed: jobs.length };
}
