import data from "./company-reports.json" with { type: "json" };

/**
 * Direct links to each report on the company's own site, by NSE symbol. Links only: no file is
 * stored or copied here. Periods were checked against the documents on the date in `asOf`.
 */
export type ReportKind = "Results" | "Presentation" | "Transcript" | "Press release";
export type CompanyReports = {
  annual: [period: string, href: string][];
  quarters: [period: string, files: Partial<Record<ReportKind, string>>][];
};
export const reportsAsOf = data.asOf;
export const companyReports = data.companies as unknown as Record<string, CompanyReports | undefined>;
