import { TradingPanel } from "@/components/trading-panel";
import { MarketReferences } from "@/components/market-references";
import { Section, DataState, Empty } from "@/components/shell";
import { Markets } from "@/components/markets";
import { desk } from "@/lib/data";
import { seriesFor } from "@/lib/markets";
export const dynamic = "force-dynamic";
export const metadata = {
  alternates: { canonical: "/markets" },
  title: "Markets Overview: Indices, Commodities & Currencies",
  description:
    "Follow indices, commodities, currencies and crypto on one page, with the source and timing of each price in IST.",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ symbol?: string }>;
}) {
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
      <TradingPanel placement="markets" fallback={<MarketReferences dashboard />} />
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
              Prices will appear here when verified market data is available.
              Each quote will show its time and whether it is real-time, delayed
              or end of day.
            </p>
          </Empty>
        </section>
      )}
    </Section>
  );
}
