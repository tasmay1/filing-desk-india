import { widgetPermission, freeBrandedEmbedsEnabled, freeBrandedPanel, type Placement } from "@/lib/widgets";
import { MarketEmbed } from "./market-embed";
import type { ReactNode } from "react";

export function TradingPanel({
  placement,
  company,
  fallback = null,
}: {
  placement: Placement;
  company?: string;
  fallback?: ReactNode;
}) {
  if (freeBrandedEmbedsEnabled(process.env.DEPLOYMENT_STAGE, process.env.TRADINGVIEW_FREE_EMBEDS)) {
    const free = freeBrandedPanel(placement, company);
    if (free) return <>{free.names.map(name => (
      <MarketEmbed key={name} {...free} names={[name]} placement={placement} autoLoad />
    ))}</>;
  }
  const panel = widgetPermission(
    process.env.DEPLOYMENT_STAGE,
    process.env.TRADINGVIEW_APPROVED,
    process.env.TRADINGVIEW_WIDGETS,
    process.env.TRADINGVIEW_SYMBOLS,
    process.env.TRADINGVIEW_VERIFIED_TIMINGS,
    placement,
    company,
  );
  return panel ? <MarketEmbed {...panel} placement={placement} /> : fallback;
}
