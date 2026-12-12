import type { Desk } from "@filing-desk/shared";

// Use the public desk only. An IPO or draft hidden by RLS cannot create a company URL.
export const companyKey = (name: string) => name.trim().toLowerCase();
export const companyPath = (name: string) =>
  "/companies/" + encodeURIComponent(companyKey(name));
export function companies(desk: Desk) {
  const names = new Map<string, string>();
  for (const name of [
    ...desk.news.flatMap((a) => a.companies),
    ...desk.filings.map((f) => f.company_name),
    ...desk.ipos.map((i) => i.company_name),
  ]) {
    if (
      typeof name !== "string" ||
      !/[\p{L}\p{N}]/u.test(name) ||
      /[\\/]/.test(name)
    )
      continue;
    names.set(companyKey(name), name.trim());
  }
  return names;
}
