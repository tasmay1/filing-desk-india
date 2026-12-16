import { shortDate } from "./format.ts";

export const num = (v: unknown) => (v == null || v === "" ? null : Number(v));
/** Issue size in crore, the unit Indian IPO tables use. */
export function crore(v: unknown) {
  const n = num(v);
  if (n == null || !Number.isFinite(n)) return "—";
  const c = n / 1e7;
  return "₹" + c.toLocaleString("en-IN", { maximumFractionDigits: c < 100 ? 2 : 0 }) + " Cr";
}
/** "10–14 Dec" or "29 Dec – 2 Jan". */
export function issueWindow(open: string | null, close: string | null) {
  if (!open || !close) return open ? "Opens " + shortDate(open) : "Unconfirmed";
  const [o, c] = [shortDate(open), shortDate(close)];
  const [od, om] = o.split(" "), [cd, cm] = c.split(" ");
  return om === cm ? od + "–" + cd + " " + cm : o + " – " + c;
}
