import "server-only";
import { istDate } from "./format";
import { issueDates, offerAt } from "./milestones";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import type {
  Desk,
  Article,
  Ipo,
  Filing,
  CalendarEvent,
  Quote,
  Subscription,
} from "@filing-desk/shared";
import { blankDesk } from "@filing-desk/shared";
import { supabaseConfig } from "./config";
import { isDemo, demoDesk } from "./demo";
export function publicClient() {
  const c = supabaseConfig();
  return c
    ? createClient(c.url, c.key, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
        global: {
          fetch: (url, options) =>
            fetch(url, {
              ...options,
              cache: "no-store",
              signal: AbortSignal.timeout(10000),
            }),
        },
      })
    : null;
}
const join = "*,source:sources!inner(id,name,homepage_url,reliability)";
export async function publicDesk(): Promise<Desk> {
  const client = publicClient();
  if (!client) return blankDesk("unconfigured");
  try {
    const [news, ipos, filings, events, quotes] = await Promise.all([
      client
        .from("articles")
        .select(join)
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(250),
      client
        .from("ipos")
        .select(join)
        .order("verified_at", { ascending: false })
        .limit(250),
      client
        .from("filings")
        .select(join)
        .order("announced_at", { ascending: false })
        .limit(250),
      client
        .from("calendar_events")
        .select(join)
        .gte("starts_at", new Date(Date.now() - 365 * 86400000).toISOString())
        .order("starts_at")
        .limit(500),
      client
        .from("market_quotes")
        .select(
          "symbol,display_name,value::text,change_percent::text,currency,frequency,observed_at,source_id,source:sources!inner(id,name,homepage_url,reliability)",
        )
        .order("observed_at", { ascending: false })
        .limit(250),
    ]);
    if ([news, ipos, filings, events, quotes].some((r) => r.error))
      return blankDesk("unavailable");
    const today = istDate(new Date().toISOString());
    const offers = (ipos.data as unknown as Ipo[]).map(i=>offerAt(i,today));
    return {
      state: "available",
      news: news.data as unknown as Article[],
      ipos: offers,
      filings: filings.data as unknown as Filing[],
      events: [
        ...(events.data as unknown as CalendarEvent[]),
        ...issueDates(offers),
      ].sort((a, b) => Date.parse(a.starts_at) - Date.parse(b.starts_at)),
      quotes: quotes.data as unknown as Quote[],
    };
  } catch {
    return blankDesk("unavailable");
  }
}
/** Every published story for the sitemap. The desk itself carries only the latest 250. */
export async function articleIndex(): Promise<Pick<Article, "slug" | "updated_at">[]> {
  const client = publicClient();
  if (!client) return [];
  const rows: Pick<Article, "slug" | "updated_at">[] = [], size = 1000;
  for (let from = 0; from < 40_000; from += size) {
    const { data, error } = await client
      .from("articles")
      .select("slug,updated_at,source:sources!inner(id)")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .order("id")
      .range(from, from + size - 1);
    // Fail the request: a short sitemap would tell search engines that pages are gone.
    if (error) throw new Error("Article index unavailable");
    rows.push(...data.map(({ slug, updated_at }) => ({ slug, updated_at })));
    if (data.length < size) break;
  }
  return rows;
}
type StoryTag = Pick<Article, "id" | "companies" | "published_at">;
type FilingTag = Pick<Filing, "id" | "company_name" | "symbol" | "announced_at">;
/**
 * Which companies every published story and filing names. The desk carries only the latest 250,
 * so company pages would otherwise lose their history as the site grows.
 */
export const companyTagDesk = cache(async (): Promise<{ news: StoryTag[]; filings: FilingTag[] }> => {
  if (isDemo()) return demoDesk;
  const client = publicClient();
  if (!client) return { news: [], filings: [] };
  const size = 1000;
  const pages = async <T,>(read: (from: number, to: number) => PromiseLike<{ data: unknown; error: unknown }>) => {
    const rows: T[] = [];
    for (let from = 0; from < 40_000; from += size) {
      const { data, error } = await read(from, from + size - 1);
      // Fail the request: a short list would report real company pages as missing.
      if (error) throw new Error("Company history unavailable");
      rows.push(...(data as T[]));
      if ((data as T[]).length < size) break;
    }
    return rows;
  };
  const [news, filings] = await Promise.all([
    pages<StoryTag>((from, to) =>
      client
        .from("articles")
        .select("id,companies,published_at,source:sources!inner(id)")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .order("id")
        .range(from, to),
    ),
    pages<FilingTag>((from, to) =>
      client
        .from("filings")
        .select("id,company_name,symbol,announced_at,source:sources!inner(id)")
        .order("announced_at", { ascending: false })
        .order("id")
        .range(from, to),
    ),
  ]);
  return { news, filings };
});
/** Full records for the given ids, newest first. Reuses what the desk already loaded. */
export async function companyHistory(
  loaded: Pick<Desk, "news" | "filings">,
  wanted: { news: { id: string }[]; filings: { id: string }[] },
  limit = 100,
) {
  const client = isDemo() ? null : publicClient();
  const fill = async <T extends { id: string }>(table: "articles" | "filings", have: T[], ids: string[]) => {
    const rows = new Map(have.map((r) => [r.id, r]));
    const missing = ids.filter((id) => !rows.has(id));
    if (missing.length && client) {
      let query = client.from(table).select(join).in("id", missing);
      if (table === "articles") query = query.eq("status", "published");
      const { data, error } = await query;
      if (error) throw new Error("Company history unavailable");
      for (const row of data as unknown as T[]) rows.set(row.id, row);
    }
    return ids.flatMap((id) => rows.get(id) ?? []);
  };
  const ids = (list: { id: string }[]) => list.slice(0, limit).map((r) => r.id);
  const [news, filings] = await Promise.all([
    fill("articles", loaded.news, ids(wanted.news)),
    fill("filings", loaded.filings, ids(wanted.filings)),
  ]);
  return { news, filings };
}
export const desk = cache(async () => (isDemo() ? demoDesk : publicDesk()));
export const article = cache(async (slug: string): Promise<Article | null> => {
  if (isDemo()) return demoDesk.news.find((a) => a.slug === slug) ?? null;
  const c = publicClient();
  if (!c) return null;
  const { data, error } = await c
    .from("articles")
    .select(join)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error) throw new Error("Article service unavailable");
  return data as unknown as Article | null;
});
export const ipo = cache(async (slug: string): Promise<Ipo | null> => {
  if (isDemo()) return demoDesk.ipos.find((i) => i.slug === slug) ?? null;
  const c = publicClient();
  if (!c) return null;
  const { data, error } = await c
    .from("ipos")
    .select(join)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error("IPO service unavailable");
  return data ? offerAt(data as unknown as Ipo, istDate(new Date().toISOString())) : null;
});
export async function subscriptions(id: string): Promise<Subscription[]> {
  // Subscription multiples are never shown from demo/reference records.
  if (isDemo()) return [];
  if (!(await publicSubscriptionsAllowed())) return [];
  const c = publicClient();
  if (!c) return [];
  const { data, error } = await c
    .from("ipo_subscriptions")
    .select("*")
    .eq("ipo_id", id)
    .order("observed_at", { ascending: false })
    .limit(350);
  if (error) return [];
  return (data ?? []).reverse();
}
const publicSubscriptionsAllowed = cache(async () => {
  const client = publicClient();
  if (!client) return false;
  const { data, error } = await client.rpc("ipos_markets_public_subscription_status");
  return !error && data === true;
});
export const providerApiAllowed = cache(async () => {
  const client = publicClient();
  if (!client) return false;
  const { data, error } = await client.rpc("ipos_markets_mobile_status");
  return !error && data === true;
});
export type SubscriptionDashboardRow = Subscription & { ipo?: Pick<Ipo, "slug" | "company_name" | "segment" | "status" | "open_date">; is_delayed?: boolean };
export async function subscriptionDashboard(includeHistory = true) {
  if (isDemo() || !(await publicSubscriptionsAllowed()))
    return { enabled: false, rows: [] as SubscriptionDashboardRow[], history: [] as SubscriptionDashboardRow[] };
  const c = publicClient()!;
  const [latest, history] = await Promise.all([
    c.from("ipo_subscription_latest").select("*").order("observed_at", { ascending: false }).limit(250),
    includeHistory
      ? c.from("ipo_subscriptions").select("*,ipo:ipos!inner(slug,company_name,segment,status,open_date)")
        .order("observed_at", { ascending: false }).limit(200)
      : { data: [] },
  ]);
  const now = Date.now();
  return {
    enabled: true,
    rows: ((latest.data ?? []) as unknown as SubscriptionDashboardRow[]).map((row) => ({
      ...row,
      is_delayed: !row.is_final && now - Date.parse(row.observed_at) > 5 * 60_000,
    })),
    history: (history.data ?? []) as unknown as SubscriptionDashboardRow[],
  };
}
export async function settings() {
  const c = publicClient();
  const defaults = {
    plans: { monthly: 99, annual: 999 },
    contact: {
      email: "",
      operator: "",
      address: "",
      grievance_officer: "",
      grievance_email: "",
    },
  };
  if (!c) return defaults;
  const { data } = await c
    .from("site_settings")
    .select("key,value")
    .in("key", ["plans", "contact"]);
  return {
    ...defaults,
    ...Object.fromEntries((data ?? []).map((r) => [r.key, r.value])),
  } as typeof defaults;
}
export const filing = cache(async (id: string): Promise<Filing | null> => {
  if (isDemo()) return demoDesk.filings.find((f) => f.id === id) ?? null;
  if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) return null;
  const client = publicClient();
  if (!client) return null;
  const { data, error } = await client
    .from("filings")
    .select(join)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Filing service unavailable");
  return data as unknown as Filing | null;
});
