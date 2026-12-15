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
