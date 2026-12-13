import { TradingPanel } from "@/components/trading-panel";
import { freeBrandedEmbedsEnabled } from "@/lib/widgets";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Market widgets",
  robots: { index: false, follow: false },
};

// A read-only presentation of the same free-beta website widgets.
// No quote API, account access, native data extraction or redistribution.
export default async function AppMarkets({ searchParams }: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  const enabled = freeBrandedEmbedsEnabled(process.env.DEPLOYMENT_STAGE, process.env.TRADINGVIEW_FREE_EMBEDS);
  return (
    <main aria-label="Filing Desk India markets" style={{ width: "100%", maxWidth: 900, margin: "0 auto", padding: 8, overflowX: "hidden" }}>
      {!enabled ? <p>Market widgets are currently unavailable.</p> :
        view === "ticker" ? <TradingPanel placement="ticker" /> :
        view === "chart" ? <TradingPanel placement="home-chart" /> :
        view === "heatmap" ? <TradingPanel placement="home-heatmap" /> :
        <>
          <h1>Market overview</h1>
          <p>TradingView · BSE end-of-day; other data may be delayed. The stock heatmap covers the S&amp;P 500, not India.</p>
          <TradingPanel placement="ticker" />
          <TradingPanel placement="markets" />
          <TradingPanel placement="global" />
        </>
      }
    </main>
  );
}
