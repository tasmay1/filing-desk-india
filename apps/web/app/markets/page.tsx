import { MarketEmbed } from "@/components/market-embed";
import { widgetPermission } from "@/lib/widgets";
import { Section, DataState, Empty } from "@/components/shell";
import { Markets } from "@/components/markets";
import { desk } from "@/lib/data";
import { seriesFor } from "@/lib/markets";
export const dynamic = "force-dynamic";
export const metadata = {
  alternates: { canonical: "/markets" },
  title: "Market Overview",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ symbol?: string }>;
}) {
  const approved = widgetPermission(
    process.env.DEPLOYMENT_STAGE,
    process.env.TRADINGVIEW_APPROVED,
    process.env.TRADINGVIEW_WIDGETS,
    process.env.TRADINGVIEW_SYMBOLS,
  );
  const data = await desk(),
    series = seriesFor(data.quotes),
    { symbol } = await searchParams;
  return (
    <Section
      active="/markets"
      title="Market Overview"
      description="Explore price movements across indices, commodities, currencies and crypto. All times are in IST."
    >
      <DataState state={data.state} />
      {series.length ? (
        <Markets
          key={symbol}
          symbol={symbol}
          demo={data.state === "demo"}
          series={series}
        />
      ) : (
        <section className="panel">
          <Empty title="Market data unavailable">
            <p>
              No authorized observations are currently available for public
              display.
            </p>
          </Empty>
        </section>
      )}
      {approved && <MarketEmbed {...approved} />}
    </Section>
  );
}
