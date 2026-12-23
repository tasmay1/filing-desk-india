import type { Desk } from "@filing-desk/shared";

// Use the public desk only. An IPO or draft hidden by RLS cannot create a company URL.

/** One URL key per issuer: "Harit Industries Limited" and "harit industries" are the same company. */
export const companyKey = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/['’.]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/(?<=.)-(?:(?:private|pvt)-)?(?:limited|ltd)$/, "");
export const companyPath = (name: string) =>
  "/companies/" + encodeURIComponent(companyKey(name));
/** Some imported stories carry several issuers in one tag, separated by semicolons. */
export const companyTags = (tags: string[] | null | undefined) => {
  const names = new Map<string, string>();
  for (const tag of tags ?? [])
    if (typeof tag === "string")
      for (const name of tag.split(";"))
        if (/[\p{L}\p{N}]/u.test(name) && !names.has(companyKey(name)))
          names.set(companyKey(name), name.trim());
  return [...names.values()];
};
type Records = Pick<Desk, "news" | "filings" | "ipos">;
/** Company names by key, with exchange symbols (HDFCBANK) folded into the issuer that files under them. */
export function companyIndex(desk: Records) {
  const symbols = new Map<string, string>();
  for (const f of desk.filings)
    if (f.symbol && f.company_name)
      symbols.set(companyKey(f.symbol), companyKey(f.company_name));
  const keyOf = (name: string) => {
    const key = companyKey(name);
    return symbols.get(key) ?? key;
  };
  const names = new Map<string, string>();
  for (const name of [
    ...desk.news.flatMap((a) => companyTags(a.companies)),
    ...desk.filings.map((f) => f.company_name),
    ...desk.ipos.map((i) => i.company_name),
  ]) {
    if (
      typeof name !== "string" ||
      !/[\p{L}\p{N}]/u.test(name) ||
      /[\\/]/.test(name)
    )
      continue;
    names.set(keyOf(name), name.trim());
  }
  return { names, keyOf };
}
export const companies = (desk: Records) => companyIndex(desk).names;
/** Published records for one issuer, whichever spelling or symbol each record uses. */
export function companyRecords<T extends Records>(desk: T, name: string) {
  const { keyOf } = companyIndex(desk);
  const key = keyOf(name);
  const matches = (value: string) => keyOf(value) === key;
  return {
    news: desk.news.filter((a) => companyTags(a.companies).some(matches)) as T["news"],
    filings: desk.filings.filter((f) => matches(f.company_name)) as T["filings"],
    ipos: desk.ipos.filter((i) => matches(i.company_name)) as T["ipos"],
  };
}
/** A page with one story, or only an IPO, repeats that record. Keep it for readers, out of search. */
export const companyIndexable = (records: Records) =>
  records.news.length + records.filings.length >= 2;
