import "server-only";
import { service } from "./service";
import {
  afterLastBidDay, biddingHours, catalogPath, enrichIssue, indiaDay, parseCatalog, parseSubscription,
  providerOrigin, subscriptionsPath, subscriptionTargets, type CatalogRow, type IssueTarget,
} from "./ipos-markets";

class ProviderError extends Error {
  constructor(message: string, readonly retrySeconds = 0) {
    super(message);
  }
}

async function providerJson(path: string, maxBytes: number, deadline: AbortSignal) {
  const url = new URL(path, providerOrigin);
  if (url.origin !== providerOrigin) throw Error("IPO_PROVIDER_URL");
  const res = await fetch(url, {
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.any([AbortSignal.timeout(8000), deadline]),
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    const retry = res.headers.get("retry-after");
    const seconds = retry && /^\d+$/.test(retry)
      ? Number(retry)
      : retry ? Math.ceil((Date.parse(retry) - Date.now()) / 1000) : 0;
    throw new ProviderError("IPO_PROVIDER_HTTP_" + res.status,
      Number.isFinite(seconds) ? Math.max(0, Math.min(seconds, 86400)) : 0);
  }
  if (!res.body || !res.headers.get("content-type")?.startsWith("application/json"))
    throw Error("IPO_PROVIDER_CONTENT");
  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let body = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) throw Error("IPO_PROVIDER_SIZE");
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode()) as unknown;
  } finally {
    await reader.cancel().catch(() => {});
  }
}
async function batches<T, R>(list: T[], run: (item: T) => Promise<R>) {
  const results: R[] = [];
  for (let start = 0; start < list.length; start += 4) {
    results.push(...await Promise.all(list.slice(start, start + 4).map(run)));
  }
  return results;
}
type Claim = { lease: string; catalog_due: boolean; subscriptions_allowed: boolean };
type StoredIssue = IssueTarget & { id: string };
type Observations = { ipo_id: string; observed_at: string; is_final: boolean; ipo: { ipo_provider_key: string } };
export async function syncIposMarkets(now = new Date()) {
  if (process.env.IPO_MARKETS_COLLECTION_ENABLED !== "true") return { state: "paused" };
  const db = service();
  if (!db) throw Error("IPO_PROVIDER_DATABASE");
  const claimResult = await db.rpc("claim_ipos_markets").maybeSingle();
  if (claimResult.error) throw Error("IPO_PROVIDER_CLAIM");
  const claim = claimResult.data as Claim | null;
  if (!claim) return { state: "idle" };
  const deadline = AbortSignal.timeout(100_000);
  try {
    let catalog: CatalogRow[] | null = null;
    if (claim.catalog_due) {
      catalog = parseCatalog(await providerJson(catalogPath, 4_000_000, deadline), now);
      // The index supplies all current terms it has. Fetch supplemental lot and allotment fields
      // first for open issues, upcoming issues and the most recently closed/listed issues.
      const details = await batches(catalog.slice(0, 48), async (row) => {
        try {
          return enrichIssue(row, await providerJson("/data/issue/" + row.slug + ".json", 4_000_000, deadline));
        } catch (error) {
          if (error instanceof ProviderError && error.message.endsWith("_404")) return row;
          throw error;
        }
      });
      catalog = [...details, ...catalog.slice(details.length)];
    }

    const snapshots = [];
    const bidding = biddingHours(now);
    const today = indiaDay(now);
    const finalWindow = Number(now.toISOString().slice(14, 16)) < 5 || claim.catalog_due;
    if (claim.subscriptions_allowed && (bidding || finalWindow)) {
      const stored = await db.from("ipos")
        .select("id,slug,company_name,segment,open_date,close_date")
        .not("ipo_provider_key", "is", null)
        .gte("close_date", indiaDay(new Date(now.getTime() - 7 * 86_400_000)))
        .lte("open_date", today)
        .limit(200);
      if (stored.error) throw Error("IPO_PROVIDER_ISSUES");
      const active = [...(catalog ?? []), ...stored.data as StoredIssue[]];
      const eligible = active.filter(i => i.open_date <= today && (afterLastBidDay(i.close_date, now) || bidding));
      if (eligible.length) {
        const seen = stored.data.length ? await db.from("ipo_subscriptions")
          .select("ipo_id,observed_at,is_final,ipo:ipos!inner(ipo_provider_key)")
          .not("subscription_basis", "is", null)
          .in("ipo_id", (stored.data as StoredIssue[]).map(i => i.id))
          .order("observed_at", { ascending: false })
          .limit(1000) : {data: [], error: null};
        if (seen.error && stored.data.length) throw Error("IPO_PROVIDER_HISTORY");
        const latest = new Map<string, Observations>();
        for (const row of (seen.data ?? []) as unknown as Observations[]) {
          if (!latest.has(row.ipo.ipo_provider_key)) latest.set(row.ipo.ipo_provider_key, row);
        }
        const index = await providerJson(subscriptionsPath, 2_000_000, deadline);
        const candidates = subscriptionTargets(index, active, now, bidding).filter(target => {
          const previous = latest.get(target.slug);
          return !previous || (Date.parse(target.observed) > Date.parse(previous.observed_at) ||
            (!previous.is_final && afterLastBidDay(target.issue.close_date, now)));
        });
        const current = await batches(candidates.slice(0, 40), async ({ path, issue }) => {
          try {
            return parseSubscription(await providerJson(path, 1_000_000, deadline), issue, now);
          } catch (error) {
            if (error instanceof ProviderError && error.message.endsWith("_404")) return null;
            throw error;
          }
        });
        snapshots.push(...current.filter(snapshot => snapshot !== null));
      }
    }

    const result = await db.rpc("finish_ipos_markets", {
      p_lease: claim.lease, p_catalog: catalog, p_snapshots: snapshots,
    });
    if (result.error || result.data !== true) throw Error("IPO_PROVIDER_COMMIT");
    return { state: "complete", offers: catalog?.length ?? 0, snapshots: snapshots.length };
  } catch (error) {
    const failure = await db.rpc("finish_ipos_markets", {
      p_lease: claim.lease, p_catalog: null, p_snapshots: [],
      p_retry_seconds: error instanceof ProviderError ? error.retrySeconds : 0,
    });
    const code = error instanceof Error && /^[A-Z_0-9]{1,64}$/.test(error.message) ? error.message : "IPO_PROVIDER_SYNC";
    console.error(JSON.stringify({ event: "ipo_provider_failed", code, recorded: failure.data === true }));
    return { state: "partial" };
  }
}
