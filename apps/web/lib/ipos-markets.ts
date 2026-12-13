const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const providerOrigin = "https://ipos.markets";
export const catalogPath = "/data/issues_index.json";
export const subscriptionsPath = "/api/v1/subscription";
type ObjectValue = Record<string, unknown>;
const record = (value: unknown): ObjectValue =>
  value && typeof value === "object" && !Array.isArray(value) ? value as ObjectValue : {};
const slug = (value: unknown) =>
  typeof value === "string" && value.length <= 180 && slugPattern.test(value) ? value : null;
const numeric = (value: unknown, max = 9_999_999_999) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= max ? value : null;
const count = (value: unknown) =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
const name = (value: unknown) =>
  typeof value === "string" && value.trim() && value.length <= 200 ? value.trim() : null;
const foldName = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const board = (value: unknown) => value === "mainboard" || value === "sme" ? value : null;
const iso = (value: unknown, now: Date) => {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?(?:Z|[+-]\d\d:\d\d)$/.test(value)) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) && ms <= now.getTime() ? new Date(ms).toISOString() : null;
};
const date = (value: unknown) => {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\d$/.test(value)) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value ? value : null;
};
export const indiaDay = (now: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(now);
const inIndia = (now: Date) => new Date(now.getTime() + 330 * 60_000);
const cutoffMinutes = 17 * 60 + 30;
const minutesOfDay = (clock: Date) => clock.getUTCHours() * 60 + clock.getUTCMinutes();
export function biddingHours(now: Date) {
  const india = inIndia(now);
  const day = india.getUTCDay();
  const minute = minutesOfDay(india);
  return day >= 1 && day <= 5 && minute >= 10 * 60 && minute < cutoffMinutes;
}
export function afterLastBidDay(closes: string, now: Date) {
  const today = indiaDay(now);
  return closes < today || (closes === today && minutesOfDay(inIndia(now)) >= cutoffMinutes);
}
const daysAgo = (now: Date, days: number) => indiaDay(new Date(now.getTime() - days * 86_400_000));
function prices(value: unknown) {
  if (typeof value !== "string") return [null, null] as const;
  const match = value.replace(/(?:₹|rs\.?|inr)\s*/gi, "").trim()
    .match(/^(\d{1,9}(?:\.\d{1,2})?)(?:\s*[-–]\s*(\d{1,9}(?:\.\d{1,2})?))?$/);
  if (!match) return [null, null] as const;
  const low = Number(match[1]);
  const high = Number(match[2] ?? match[1]);
  return low > 0 && high >= low ? [low, high] as const : [null, null] as const;
}
function unique<T extends { slug: string }>(rows: T[]) {
  const seen = new Set<string>();
  return rows.filter(({ slug }) => seen.has(slug) ? false : Boolean(seen.add(slug)));
}
export function parseCatalog(payload: unknown, now: Date) {
  const data = record(payload);
  const timestamp = iso(data.generated, now);
  if (!timestamp || !Array.isArray(data.issues) || data.issues.length === 0)
    throw Error("INVALID_IPO_CATALOG");
  const cutoff = daysAgo(now, 45);
  const today = indiaDay(now);
  const rows = data.issues.flatMap((item) => {
    const i = record(item), key = slug(i.slug), company = name(i.name), segment = board(i.board);
    const opened = date(i.open), closed = date(i.close), listing = date(i.listing);
    if (!key || !company || !segment || i.offer_type !== "ipo" || !opened || !closed || closed < opened
        || (listing && listing < closed) || closed < cutoff) return [];
    const listed = listing && listing <= today && ["listed", "post_listing"].includes(String(i.stage));
    const status = listed ? "listed" : opened > today ? "upcoming" : closed >= today ? "open" : "closed";
    const [low, high] = prices(i.band);
    const crore = numeric(i.size);
    return [{
      slug: key, company_name: company, segment, status, exchange: null as string | null,
      open_date: opened, close_date: closed, listing_date: listing,
      allotment_date: null as string | null, price_low: low, price_high: high,
      lot_size: null as number | null, issue_size_rupees: crore === null ? null : Math.round(crore * 1e9) / 100,
      schedule_tentative: status === "upcoming" && !["rhp_filed", "open"].includes(String(i.stage)),
      verified_at: timestamp,
    }];
  });
  return unique(rows).sort((a, b) =>
    Number(["open", "upcoming"].includes(b.status)) - Number(["open", "upcoming"].includes(a.status)) ||
    b.close_date.localeCompare(a.close_date)).slice(0, 200);
}
export type CatalogRow = ReturnType<typeof parseCatalog>[number];
export function enrichIssue(row: CatalogRow, payload: unknown): CatalogRow {
  const d = record(payload);
  if (d.slug !== row.slug || board(d.board) !== row.segment
      || foldName(name(d.display) ?? "") !== foldName(row.company_name)) throw Error("IPO_DETAIL_MISMATCH");
  const lot = count(d.lot_size);
  const allotment = date(d.allotment_date);
  const [low, high] = prices(record(d.price_band).raw);
  const size = numeric(d.issue_size_cr);
  const symbols = record(d.symbols);
  const exchange = [symbols.nse && "NSE", (d.bse_scrip || symbols.bse) && "BSE"].filter(Boolean).join(" / ");
  return {
    ...row, exchange: exchange || null,
    allotment_date: allotment && allotment >= row.close_date &&
      (!row.listing_date || allotment <= row.listing_date) ? allotment : null,
    lot_size: lot && lot <= 10_000_000 ? lot : null,
    price_low: low ?? row.price_low, price_high: high ?? row.price_high,
    issue_size_rupees: size === null ? row.issue_size_rupees : Math.round(size * 1e9) / 100,
  };
}
export type IssueTarget = Pick<CatalogRow, "slug" | "company_name" | "segment" | "open_date" | "close_date">;
export function subscriptionTargets(payload: unknown, issues: IssueTarget[], now: Date, bidding: boolean) {
  const data = record(payload);
  if (!Array.isArray(data.issues)) throw Error("INVALID_SUBSCRIPTION_INDEX");
  const today = indiaDay(now), cutoff = daysAgo(now, 7);
  const eligible = new Map(issues.filter(i => i.open_date <= today && i.close_date >= cutoff &&
    (afterLastBidDay(i.close_date, now) || bidding)).map(i => [i.slug, i]));
  return unique(data.issues.flatMap(item => {
    const r = record(item), key = slug(r.slug), issue = key && eligible.get(key);
    const observed = iso(r.as_of, now);
    if (!issue || issue.segment !== r.board || !observed || typeof r.path !== "string" ||
        !/^\/api\/v1\/subscription\/[a-zA-Z0-9-]{1,180}\.json$/.test(r.path)) return [];
    return [{ slug: issue.slug, issue, path: r.path, observed }];
  })).sort((a, b) => b.observed.localeCompare(a.observed));
}
export function parseSubscription(payload: unknown, issue: IssueTarget, now: Date) {
  const data = record(payload), basis = data.basis;
  const observed = iso(data.as_of, now);
  if (data.slug !== issue.slug || data.board !== issue.segment
      || foldName(name(data.name) ?? "") !== foldName(issue.company_name)
      || !observed || indiaDay(new Date(observed)) < issue.open_date
      || data.subscription_pending === true || data.bse_exchange_only === true
      || (basis !== "exact" && basis !== "lower_bound" && basis !== "bids_only")) return null;
  const categories = record(data.categories);
  const times = (...keys: string[]) => {
    for (const key of keys) {
      const value = numeric(record(categories[key]).times);
      if (value !== null) return value;
    }
    return null;
  };
  const total = basis === "exact" ? numeric(data.total_times) : null;
  const floor = basis === "lower_bound" ? numeric(data.lower_bound_times) : null;
  const bid = count(data.total_bid);
  if (total === null && floor === null && bid === null && Object.keys(categories).length === 0) return null;
  return {
    slug: issue.slug, observed_at: observed, subscription_basis: basis,
    is_final: data.final === true, total_multiple: total, lower_bound_multiple: floor,
    qib_multiple: times("QIB"), nii_multiple: times("NII"), retail_multiple: times("RII"),
    small_hni_multiple: times("sNII", "SNII", "sHNI", "SHNI"),
    big_hni_multiple: times("bNII", "BNII", "bHNI", "BHNI"),
    employee_multiple: times("EMP"), shareholder_multiple: times("SH"),
    shares_offered: count(data.total_offered), shares_bid: bid,
  };
}
