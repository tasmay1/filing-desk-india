import { Section, DataState } from "@/components/shell";
import { FilingDesk } from "@/components/desks";
import { desk } from "@/lib/data";
export const dynamic = "force-dynamic";
export const metadata = {
  alternates: { canonical: "/filings" },
  title: "Corporate Filings of Indian Companies",
  description:
    "Search corporate filings by Indian companies: results, dividends, board meetings, orders and acquisitions, with links to the original documents.",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ company?: string }>;
}) {
  const data = await desk();
  const query = (await searchParams).company?.slice(0, 120) ?? "";
  return (
    <Section
      active="/filings"
      title="Corporate Filings"
      description="Search original company disclosures by company, sector, announcement type and date."
    >
      <DataState state={data.state} />
      <FilingDesk filings={data.filings} initialQuery={query} key={query} />
    </Section>
  );
}
