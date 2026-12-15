export const money = (value: number | string | null | undefined) =>
  value == null
    ? "Unavailable"
    : new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
      }).format(Number(value));
export const label = (s: string) =>
  ({
    ipos: "IPOs",
    rbi: "RBI",
    ipo: "IPO",
    sme: "SME",
    qib: "QIB",
    nii: "NII",
    ebitda: "EBITDA",
    us_federal_reserve: "US Federal Reserve",
  })[s] ??
  s
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
export const istTime = (s: string) =>
  new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(s));
export const istDate = (s: string) =>
  new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(s));
export const ipoStatus = (s: string) =>
  ({
    open: "Open",
    upcoming: "Upcoming",
    closed: "Closed",
    allotment_awaited: "Allotment awaited",
    allotted: "Allotted",
    listing_upcoming: "Listing upcoming",
    listed: "Recently listed",
  })[s] ?? label(s);
export function validDate(value: string | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const d = new Date(value + "T00:00:00Z");
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value
    ? value
    : undefined;
}
export function safeUrl(value: string | null | undefined) {
  try {
    const u = new URL(value ?? "");
    return u.protocol === "https:" && !u.username && !u.password
      ? u.href
      : null;
  } catch {
    return null;
  }
}

export const shortDate = (s: string, year = false) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    ...(year ? { year: "numeric" as const } : {}),
    timeZone: "Asia/Kolkata",
  }).format(new Date(s));
export const rupees = (n: number | null) =>
  n == null
    ? "—"
    : "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
export const band = (low: number | null, high: number | null) =>
  low == null || high == null
    ? "—"
    : low === high
      ? rupees(low)
      : rupees(low) + " – " + rupees(high);
export function storyPhoto(category: string) {
  if (["rbi", "economy", "government_policies"].includes(category))
    return "/images/policy.webp";
  if (
    [
      "global_markets",
      "corporate",
      "commodities",
      "corporate_announcements",
    ].includes(category)
  )
    return "/images/mumbai.webp";
  return "/images/market-tower.webp";
}

/** Local editorial artwork, selected deterministically for old and new articles. */
export function storyBanner(category: string, headline = "") {
  const key = category.trim().toLowerCase().replace(/[\s-]+/g, "_");
  const title = headline.toLowerCase();
  const direct: Record<string, string> = {
    market_update: "market-update", market_rally: "market-rally",
    market_decline: "market-decline", ipo_subscription: "ipo-subscription",
    ipo_allotment: "ipo-allotment", ipo_listing: "ipo-listing",
    corporate_filings: "corporate-filings", corporate_announcements: "corporate-filings",
    quarterly_results: "quarterly-results", financial_results: "quarterly-results",
    earnings: "quarterly-results", dividends: "dividends", dividend: "dividends",
    rbi: "rbi-policy", rbi_policy: "rbi-policy", federal_reserve: "fed-policy",
    us_federal_reserve: "fed-policy", fed_policy: "fed-policy", fed: "fed-policy",
    inflation: "inflation", economic_calendar: "economic-calendar",
    union_budget: "union-budget", budget: "union-budget",
    banking: "banking-finance", banking_finance: "banking-finance",
    finance: "banking-finance", commodities: "commodities",
    currency: "currency", forex: "currency", foreign_exchange: "currency",
    global_markets: "global-markets", sebi: "sebi-regulation",
    sebi_regulation: "sebi-regulation",
  };
  let id = Object.hasOwn(direct, key) ? direct[key] : undefined;
  if (!id && ["ipo", "ipos", "primary_markets"].includes(key)) {
    id = /\ballot(?:ment|ted)?\b/.test(title) ? "ipo-allotment"
      : /\b(subscription|subscribed|bidding)\b/.test(title) ? "ipo-subscription"
      : /\b(listing|listed|debut)\b/.test(title) ? "ipo-listing" : "ipo";
  }
  if (!id && ["corporate", "companies", "company", "filings"].includes(key)) {
    id = /\b(dividend|dividends)\b/.test(title) ? "dividends"
      : /\b(quarterly results|financial results|earnings|q[1-4] results)\b/.test(title)
        ? "quarterly-results" : "corporate-filings";
  }
  if (!id && ["economy", "macroeconomics", "indian_economy", "global_economy", "government_policies", "regulation"].includes(key)) {
    id = /\b(federal reserve|fomc|fed)\b/.test(title) ? "fed-policy"
      : /\b(rbi|reserve bank of india)\b/.test(title) ? "rbi-policy"
      : /\bsebi\b/.test(title) ? "sebi-regulation"
      : /\b(union budget|finance bill)\b/.test(title) ? "union-budget"
      : /\b(inflation|cpi|wpi|pce)\b/.test(title) ? "inflation" : "economic-calendar";
  }
  if (!id && ["markets", "indian_markets"].includes(key)) {
    const market = /\b(nifty|sensex|markets?|indices|equities)\b/.test(title);
    const up = /\b(rall(?:y|ies|ied)|surge[sd]?|gain[sed]*|rise[sn]?|rose)\b/.test(title);
    const down = /\b(fall[sn]?|fell|decline[sd]?|drop(?:s|ped)?|slump[sed]*|loss(?:es)?)\b/.test(title);
    id = market && up && !down ? "market-rally"
      : market && down && !up ? "market-decline" : "market-update";
  }
  return "/editorial-banners/" + (id ?? "market-update") + ".svg";
}
