import type { Desk, Filing } from "@filing-desk/shared";
import type { CompanyProfile } from "./company-profiles";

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
/** Everyday names that differ from the registered name. */
const otherNames: Record<string, string> = {
  oyo: "oravel-stays",
  "oyo-prism": "oravel-stays",
  mtnl: "mahanagar-telephone-nigam",
};
type Records = {
  news: Pick<Desk["news"][number], "companies">[];
  filings: Pick<Desk["filings"][number], "company_name" | "symbol">[];
  ipos: Pick<Desk["ipos"][number], "company_name">[];
};
/** Company names by key, with exchange symbols (HDFCBANK) folded into the issuer that files under them. */
export function companyIndex(desk: Records, profiles: CompanyProfile[] = []) {
  const symbols = new Map<string, string>(Object.entries(otherNames));
  for (const p of profiles)
    for (const other of [p.symbol, ...p.aliases])
      if (companyKey(other) !== companyKey(p.name))
        symbols.set(companyKey(other), companyKey(p.name));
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
    {
      // An everyday name never replaces the registered one.
      const key = keyOf(name);
      if (!names.has(key) || !(companyKey(name) in otherNames)) names.set(key, name.trim());
    }
  }
  for (const p of profiles) names.set(companyKey(p.name), p.name);
  return { names, keyOf };
}
export const companies = (desk: Records, profiles: CompanyProfile[] = []) =>
  companyIndex(desk, profiles).names;
/** Published records for one issuer, whichever spelling or symbol each record uses. */
export function companyRecords<T extends Records>(
  desk: T,
  name: string,
  profiles: CompanyProfile[] = [],
) {
  const { keyOf } = companyIndex(desk, profiles);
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
/** Splits filings into the groups a reader looks for. Each filing appears in exactly one. */
export function filingGroups<T extends Pick<Filing, "category" | "title">>(filings: T[]) {
  const groups = { results: [] as T[], annual: [] as T[], other: [] as T[] };
  for (const f of filings) {
    const category = f.category.toLowerCase().replace(/[\s-]+/g, "_");
    // The category decides. Titles are read only when the category is a general one.
    const general = ["general", "disclosure", "other"].includes(category);
    if (["annual_report", "annual_reports"].includes(category) ||
        (general && /\b(annual report|form 20-f)\b/i.test(f.title)))
      groups.annual.push(f);
    else if (["financial_results", "quarterly_results", "results", "earnings"].includes(category) ||
        (general && /\b(financial|quarterly) results\b/i.test(f.title)))
      groups.results.push(f);
    else groups.other.push(f);
  }
  return groups;
}
/**
 * A profile page is worth a search visit once it lists individual reports or figures. The rest
 * still need two published records.
 */
export const profileIndexable = (
  profile: CompanyProfile | undefined,
  reports: Record<string, unknown>,
  figures: Record<string, unknown>,
) => Boolean(profile && (reports[profile.symbol] || figures[profile.symbol]));
