import type { Ipo } from "@filing-desk/shared";
import { band, rupees, shortDate } from "./format.ts";

/** Search text for an IPO page. Every phrase is built from a field that is actually published. */
export const ipoName = (i: Pick<Ipo, "company_name">) =>
  i.company_name.replace(/\s+(?:limited|ltd\.?)$/i, "") + " IPO";
const day = (d: string) => shortDate(d, true);
/** ₹400 crore, the way issue sizes are written in India. */
export const crore = (n: number) =>
  n >= 1e7
    ? "₹" + (n / 1e7).toLocaleString("en-IN", { maximumFractionDigits: 2 }) + " crore"
    : rupees(n);
const minimum = (i: Ipo) =>
  i.price_high && i.lot_size ? i.price_high * i.lot_size * (i.minimum_lots ?? 1) : null;
const hasBand = (i: Ipo) => i.price_low != null && i.price_high != null;

export function ipoTitle(i: Ipo, hasSubscription = false) {
  const past = ["closed", "allotment_awaited", "allotted", "listing_upcoming"].includes(i.status);
  const parts = (
    i.status === "listed"
      ? [hasBand(i) && "Issue Price", i.listing_date && "Listing Date", i.lot_size && "Lot Size"]
      : past
        ? [i.allotment_date && "Allotment Date", i.listing_date && "Listing Date", hasSubscription && "Subscription", hasBand(i) && "Price Band"]
        : [hasBand(i) && "Price Band", i.open_date && "Dates", i.lot_size && "Lot Size", hasSubscription && "Subscription"]
  ).filter((v): v is string => typeof v === "string").slice(0, 3);
  return ipoName(i) + (parts.length ? ": " + parts.join(", ") : "");
}
export function ipoDescription(i: Ipo) {
  const facts = [
    i.open_date && i.close_date && `Open ${day(i.open_date)} to ${day(i.close_date)}`,
    hasBand(i) && `price band ${band(i.price_low, i.price_high)}`,
    i.lot_size && `lot size ${i.lot_size.toLocaleString("en-IN")} shares`,
    i.issue_size_rupees && `issue size ${crore(i.issue_size_rupees)}`,
    i.allotment_date && `allotment ${day(i.allotment_date)}`,
    i.listing_date && `listing ${day(i.listing_date)}`,
  ].filter(Boolean);
  return facts.length ? `${ipoName(i)}: ${facts.join(", ")}.` : (i.description ?? undefined);
}
/** Plain answers to common reader questions. A question is left out when its field is missing. */
export function ipoQuestions(i: Ipo): [string, string][] {
  const name = ipoName(i), tentative = i.schedule_tentative ? " This schedule is tentative." : "";
  const rows: [string, string][] = [];
  if (i.open_date && i.close_date)
    rows.push([`What are the ${name} dates?`, `The issue is dated ${day(i.open_date)} to ${day(i.close_date)}.${tentative}`]);
  if (hasBand(i))
    rows.push([`What is the ${name} price band?`, `The price band is ${band(i.price_low, i.price_high)} per share.`]);
  const cost = minimum(i);
  if (i.lot_size && cost)
    rows.push([
      `What is the ${name} lot size?`,
      `One lot is ${i.lot_size.toLocaleString("en-IN")} shares. ` +
        (i.minimum_lots
          ? `The recorded minimum is ${i.minimum_lots} ${i.minimum_lots === 1 ? "lot" : "lots"}, which costs ${rupees(cost)} at the upper price.`
          : `One lot costs ${rupees(cost)} at the upper price. Check the offer document for the minimum application.`),
    ]);
  if (i.allotment_date)
    rows.push([`When is the ${name} allotment date?`, `The allotment date on record is ${day(i.allotment_date)}.${tentative}${i.registrar ? ` The registrar is ${i.registrar}.` : ""}`]);
  if (i.listing_date)
    rows.push([`When is the ${name} listing date?`, `The listing date on record is ${day(i.listing_date)}${i.exchange ? ` on ${i.exchange}` : ""}.${tentative}`]);
  return rows;
}
