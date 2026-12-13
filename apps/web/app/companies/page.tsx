import Link from "next/link";
import { Building2, ArrowRight } from "lucide-react";
import { Section, DataState } from "@/components/shell";
import { TerminalPanel, PanelHead, UnavailableModule } from "@/components/terminal/panel";
import { Issuer } from "@/components/identity";
import { desk } from "@/lib/data";
import { companies, companyKey, companyPath } from "@/lib/companies";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Company Intelligence",
  alternates: { canonical: "/companies" },
  description:
    "Unified company intelligence pages for Indian issuers with verified news, corporate filings, timelines, and IPO documents.",
};

export default async function CompaniesDirectoryPage() {
  const data = await desk();
  const list = Array.from(companies(data).values()).sort((a, b) =>
    a.localeCompare(b, "en-IN"),
  );

  return (
    <Section
      active="/companies"
      title="Company Intelligence"
      description="Explore unified issuer research pages combining verified news, corporate disclosures, IPO records, and timelines."
    >
      <DataState state={data.state} />
      <TerminalPanel ariaLabel="Verified company directory">
        <PanelHead
          title="Tracked & Covered Companies"
          icon={<Building2 size={15} />}
          meta={<span className="fd-badge">{list.length} issuers</span>}
        />
        {list.length ? (
          <ul className="panel-rows">
            {list.map((name) => {
              const key = companyKey(name);
              const newsCount = data.news.filter((n) =>
                n.companies.some((c) => companyKey(c) === key),
              ).length;
              const filingCount = data.filings.filter(
                (f) => companyKey(f.company_name) === key,
              ).length;
              const ipoCount = data.ipos.filter(
                (i) => companyKey(i.company_name) === key,
              ).length;

              return (
                <li key={key}>
                  <Link href={companyPath(name)}>
                    <Issuer name={name} />
                    <span className="row-body">
                      <strong>{name}</strong>
                      <small>
                        {newsCount} stories · {filingCount} filings · {ipoCount} IPO records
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
              title="No company records loaded"
              reason="Verified company profiles appear once published stories, filings, or IPO records are available."
            />
          </div>
        )}
      </TerminalPanel>
    </Section>
  );
}
