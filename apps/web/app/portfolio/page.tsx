import { Section, DataState } from "@/components/shell";
import { PortfolioTracker } from "@/components/terminal/portfolio-tracker";
import { desk } from "@/lib/data";
import { companies } from "@/lib/companies";
import { isDemo } from "@/lib/demo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Portfolio Tracker",
  robots: { index: false, follow: false },
};

export default async function PortfolioPage() {
  const data = await desk();
  const demo = isDemo();
  const companyNames = Array.from(companies(data).values());

  return (
    <Section
      active="/portfolio"
      title="Portfolio Tracker"
      description="Manual-entry portfolio ledger with unrealised and realised returns, dividends, sector allocation, and concentration analysis. No broker connection or trading execution."
    >
      <DataState state={data.state} />
      <PortfolioTracker availableCompanies={companyNames} demo={demo} />
    </Section>
  );
}
