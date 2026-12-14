import { cookies, headers } from "next/headers";
import { widgetPermission, freeBrandedEmbedsEnabled, freeBrandedPanel, type Placement } from "@/lib/widgets";
import { MarketEmbed } from "./market-embed";
import type { ReactNode } from "react";

// Hostname with an optional port. Anything else (IPv6 literals, odd proxies)
// leaves the embed on its client-side fallback rather than failing the page.
const safeHost = /^[a-z0-9.-]{1,253}(:\d{1,5})?$/i;

export async function TradingPanel({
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
    if (free) {
      const requestHost = (await headers()).get("host") ?? "";
      const host = safeHost.test(requestHost) ? requestHost : undefined;
      // Resolved theme saved by the layout's inline theme script on earlier
      // visits. Rendering the matching theme avoids reloading every frame
      // after hydration for dark-mode visitors.
      const dark = (await cookies()).get("desk-dark")?.value === "1";
      return <>{free.names.map(name => (
        <MarketEmbed key={name} {...free} names={[name]} placement={placement} autoLoad host={host} serverDark={dark} />
      ))}</>;
    }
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
