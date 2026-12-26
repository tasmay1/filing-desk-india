import Link from "next/link";
import { Building2, ArrowRight } from "lucide-react";
import { Section, DataState } from "@/components/shell";
import { TerminalPanel, PanelHead, UnavailableModule } from "@/components/terminal/panel";
import { Issuer } from "@/components/identity";
import { desk } from "@/lib/data";
import { companies, companyIndex, companyKey, companyPath, companyRecords } from "@/lib/companies";
import { companyProfiles } from "@/lib/company-profiles";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Indian Companies: News, Filings & IPO Records",
  alternates: { canonical: "/companies" },
  description:
    "Find an Indian company and see its news, corporate filings, quarterly results, annual reports and investor relations pages in one place.",
};

export default async function CompaniesDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const [data, params] = await Promise.all([desk(), searchParams]);
  const query = (typeof params.q === "string" ? params.q : "").trim().slice(0, 80);
  const profiles = new Map(companyProfiles.map((p) => [companyKey(p.name), p]));
  const { keyOf } = companyIndex(data, companyProfiles);
  const wanted = query.toLowerCase();
  const list = Array.from(companies(data, companyProfiles).values())
    .filter(
      (name) =>
        !wanted ||
        name.toLowerCase().includes(wanted) ||
        // "SBI" and "HDFCBANK" find the company they belong to.
        keyOf(query) === keyOf(name) ||
        profiles.get(keyOf(name))?.symbol.toLowerCase().startsWith(wanted),
    )
    .sort((a, b) => a.localeCompare(b, "en-IN"));

  return (
    <Section
      active="/companies"
      title="Companies"
      description="News, filings, quarterly results, annual reports and investor relations pages, one page per company."
    >
      <DataState state={data.state} />
      <form className="company-search" role="search" action="/companies">
        <label htmlFor="company-q">Find a company</label>
        <div>
          <input
            id="company-q"
            name="q"
            type="search"
            maxLength={80}
            defaultValue={query}
            placeholder="Name or NSE symbol"
          />
          <button type="submit" className="button primary">Search</button>
        </div>
      </form>
      <TerminalPanel ariaLabel="Company directory">
        <PanelHead
          title={query ? "Matching companies" : "All companies"}
          icon={<Building2 size={15} />}
          meta={<span className="fd-badge">{list.length} {list.length === 1 ? "company" : "companies"}</span>}
        />
        {list.length ? (
          <ul className="panel-rows">
            {list.map((name) => {
              const records = companyRecords(data, name, companyProfiles);
              const newsCount = records.news.length;
              const filingCount = records.filings.length;
              const ipoCount = records.ipos.length;
              const summary = [
                newsCount && `${newsCount} ${newsCount === 1 ? "story" : "stories"}`,
                filingCount && `${filingCount} ${filingCount === 1 ? "filing" : "filings"}`,
                ipoCount && "IPO record",
                profiles.has(keyOf(name)) && "Company reports",
              ].filter(Boolean);

              return (
                <li key={name}>
                  <Link href={companyPath(name)}>
                    <Issuer name={name} />
                    <span className="row-body">
                      <strong>{name}</strong>
                      <small>
                        {summary.join(" · ")}
                      </small>
                    </span>
                    <ArrowRight size={15} />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="fd-panel-body">
            <UnavailableModule
              title={query ? "No matching company" : "No companies loaded"}
              reason={
                query
                  ? "Try the full company name or its NSE symbol."
                  : "Companies appear once stories, filings or IPO records are published."
              }
            />
          </div>
        )}
      </TerminalPanel>
    </Section>
  );
}
