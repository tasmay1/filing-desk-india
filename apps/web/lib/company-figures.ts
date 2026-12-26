import data from "./company-figures.json" with { type: "json" };

/**
 * Quarterly figures read from each company's results filings on SEC EDGAR, an approved source.
 * Money is in ₹ crore. Net interest income is interest earned less interest expended. Quarters
 * that appear in more than one filing were compared and agree. Oldest quarter first.
 */
export type CompanyFigures = {
  basis: string;
  rows: [label: string, key: string][];
  /** What changed in the latest quarter, in our own words. */
  summary: string[];
  quarters: [period: string, values: Record<string, number>, filing: string][];
};
export const companyFigures = data.companies as unknown as Record<string, CompanyFigures | undefined>;
/** Whole numbers for crore, two decimals for per-share values, one or two for percentages. */
export const figure = (key: string, value: number) =>
  value.toLocaleString("en-IN", {
    minimumFractionDigits: key === "eps" || key === "npa" ? 2 : key === "margin" ? 1 : 0,
  });
