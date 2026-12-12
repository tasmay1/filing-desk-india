import { widgetPermission, type Placement } from "@/lib/widgets";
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
