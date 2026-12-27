export const widgetNames = {
  "ticker-tape": "Market ticker",
  "advanced-chart": "Interactive chart",
  "market-overview": "Market overview",
  "stock-heatmap": "Sector heatmap",
  screener: "Stock screener",
  "forex-cross-rates": "Forex overview",
  "crypto-coins-heatmap": "Crypto overview",
  "symbol-info": "Symbol information",
  "symbol-overview": "Symbol overview",
  financials: "Company financials",
  "technical-analysis": "Technical analysis",
  events: "Economic calendar",
  "market-quotes": "Global markets",
  timeline: "Financial news",
} as const;
export type WidgetName = keyof typeof widgetNames;

// Identifiers are candidates only. Venue coverage and quote timing must be verified separately.
export const instruments = [
  ["NSE:NIFTY", "Nifty 50", "Indices"],
  ["NSE:BANKNIFTY", "Bank Nifty", "Indices"],
  ["BSE:SENSEX", "Sensex", "Indices"],
  ["NSE:INDIAVIX", "India VIX", "Indices"],
  ["NSEIX:NIFTY1!", "GIFT Nifty futures", "Indices"],
  ["SP:SPX", "S&P 500", "Indices"],
  ["NASDAQ:NDX", "Nasdaq 100", "Indices"],
  ["DJ:DJI", "Dow Jones Industrial Average", "Indices"],
  ["FX_IDC:USDINR", "USD/INR", "Currencies"],
  ["TVC:GOLD", "Gold", "Commodities"],
  ["TVC:SILVER", "Silver", "Commodities"],
  ["NYMEX:CL1!", "WTI crude oil futures", "Commodities"],
  ["BITSTAMP:BTCUSD", "Bitcoin / USD", "Crypto"],
  ["BITSTAMP:ETHUSD", "Ethereum / USD", "Crypto"],
  ["BSE:RELIANCE", "Reliance Industries", "Companies"],
  ["BSE:TCS", "TCS", "Companies"],
  ["BSE:INFY", "Infosys", "Companies"],
  ["BSE:MTNL", "MTNL", "Companies"],
] as const;
const candidates = new Map<string, (typeof instruments)[number]>(
  instruments.map((i) => [i[0], i]),
);
const placements = {
  ticker: ["ticker-tape"],
  compact: ["market-overview"],
  "home-chart": ["advanced-chart"],
  "home-heatmap": ["stock-heatmap"],
  global: ["market-quotes"],
  markets: [
    "advanced-chart",
    "technical-analysis",
    "market-quotes",
    "screener",
    "stock-heatmap",
    "forex-cross-rates",
    "crypto-coins-heatmap",
    "market-overview",
    "symbol-info",
    "events",
    "timeline",
  ],
  company: ["advanced-chart", "symbol-overview", "financials", "technical-analysis"],
} as const;
export type Placement = keyof typeof placements;
export const collections = new Set<WidgetName>([
  "stock-heatmap",
  "screener",
  "forex-cross-rates",
  "crypto-coins-heatmap",
  "events",
  "timeline",
]);
const timingLabels = {
  real_time: "Real-time",
  delayed: "Delayed",
  end_of_day: "End of day",
} as const;
export function tradingViewSymbolUrl(symbol: string) {
  if (!candidates.has(symbol)) return null;
  return "https://www.tradingview.com/symbols/" +
    encodeURIComponent(symbol.replace(":", "-")) + "/";
}
export type Panel = {
  names: WidgetName[];
  symbols: string[];
  timing: Record<string, string>;
};

// Free, attributed provider-hosted embeds for the owner's non-monetized beta.
// This is not an exchange data license or approval for commercial use.
// Free, attributed widgets and the scoped official-source collectors are for a
// non-commercial site. Production counts only while no monetization is switched on:
// payments run solely in the staging sandbox and the code has no ad slots. Setting
// MONETIZATION_ENABLED=true (or adding ads/payments) must turn these off again.
export function nonCommercialStage(stage: string | undefined, monetization = process.env.MONETIZATION_ENABLED) {
  return stage === "beta" || (stage === "production" && monetization !== "true");
}

export function freeBrandedEmbedsEnabled(stage: string | undefined, enabled: string | undefined) {
  return nonCommercialStage(stage) && enabled === "true";
}

export function freeBrandedPanel(placement: Placement, company?: string): Panel | null {
  const symbols = instruments.filter(([id, title, group]) => {
    if (id.startsWith("NSE:") || id.startsWith("NSEIX:")) return false;
    if (placement === "company")
      return group === "Companies" && title.toLowerCase() === company?.trim().toLowerCase();
    return group !== "Companies";
  }).map(([id]) => id);
  if (!symbols.length) return null;
  const names: WidgetName[] = placement === "markets"
    ? ["market-overview", "stock-heatmap", "advanced-chart"]
    : placement === "company" ? ["advanced-chart", "symbol-overview"]
    : placement === "home-chart" ? ["advanced-chart"]
    : placement === "home-heatmap" ? ["stock-heatmap"]
    : placement === "ticker" ? ["ticker-tape"]
    : placement === "compact" ? ["market-overview"] : ["market-quotes"];
  const timing: Record<string, string> = {};
  for (const id of symbols) timing[id] = id.startsWith("BSE:")
    ? "End of day"
    : "Provider timing · may be delayed";
  timing["stock-heatmap"] = "S&P 500 · provider timing may be delayed";
  return { names, symbols, timing };
}

export function widgetPermission(
  stage: string | undefined,
  approved: string | undefined,
  widgets = "",
  symbols = "",
  reviewedTimings = "",
  placement: Placement = "markets",
  company?: string,
): Panel | null {
  if (stage !== "staging" || approved !== "true") return null;
  const timing: Record<string, string> = {};
  for (const pair of reviewedTimings.split(",")) {
    const [key, frequency, ...extra] = pair.split("=");
    if (
      !extra.length &&
      Object.hasOwn(timingLabels, frequency) &&
      (candidates.has(key) || collections.has(key as WidgetName))
    )
      timing[key] = timingLabels[frequency as keyof typeof timingLabels];
  }
  const allowed = instruments
    .filter(([id, title, group]) => {
      if (!symbols.split(",").includes(id)) return false;
      // NSE widget availability is unresolved. No identifier fallback or venue substitution.
      if (id.startsWith("NSE:") || id.startsWith("NSEIX:")) return false;
      if (id.startsWith("BSE:")) timing[id] = timingLabels.end_of_day;
      if (!timing[id]) return false;
      if (placement === "company")
        return (
          group === "Companies" &&
          title.toLowerCase() === company?.trim().toLowerCase()
        );
      return placement !== "global" || group !== "Companies";
    })
    .map(([id]) => id);
  if (!allowed.length) return null;
  const names = placements[placement].filter(
    (name) =>
      widgets.split(",").includes(name) &&
      name !== "technical-analysis" &&
      (!collections.has(name) || timing[name]),
  );
  if (!names.length) return null;
  return { names, symbols: allowed, timing };
}

export const widgetHost = "https://www.tradingview-widget.com";

// Frames carry their URL in data-tv-src and get src only once they sit in the
// visible document. Streamed Suspense content is parsed into a hidden
// container and then moved into place; a frame that started loading there
// would load again after the move. A frame also waits until it is within
// frameMargin of the viewport: each one pulls about 0.5 MB of TradingView
// scripts, and native loading="lazy" starts iframes 1250-2500 px early, so
// every chart on the page used to load at once and slowed the one on screen.
// Runs from the layout's early inline script.
export const frameMargin = "300px 0px";
export const revealFramesScript =
  "try{const H=" + JSON.stringify(widgetHost + "/embed-widget/") + "," +
  "N=new WeakSet(),I=typeof IntersectionObserver=='function'&&new IntersectionObserver(e=>e.forEach(x=>{" +
  "if(x.isIntersecting){N.add(x.target);I.unobserve(x.target);s(x.target)}}),{rootMargin:" + JSON.stringify(frameMargin) + "})," +
  "s=f=>{const u=f.getAttribute('data-tv-src');" +
  "if(!u||!u.startsWith(H)||f.closest('[hidden]')||f.getAttribute('src')===u)return;" +
  "if(I&&!N.has(f)){I.observe(f);return}f.setAttribute('src',u)}," +
  "w=n=>{if(n.nodeType!==1)return;if(n.matches('iframe[data-tv-src]'))s(n);n.querySelectorAll('iframe[data-tv-src]').forEach(s)};" +
  "new MutationObserver(m=>m.forEach(r=>r.type==='attributes'?(r.attributeName==='hidden'?w(r.target):s(r.target)):r.addedNodes.forEach(w)))" +
  ".observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['data-tv-src','hidden']})}catch{}";

// Loads TradingView's own widget page directly. Their embed script builds the
// same URL; wrapping it in a sandboxed srcdoc frame gave the inner frame an
// opaque origin and no page address, so the widgets rendered blank.
export function widgetUrl(
  name: WidgetName,
  symbol: string,
  dark: boolean,
  page: { hostname: string; uri: string },
  group: string[] = [symbol],
) {
  if (
    !Object.hasOwn(widgetNames, name) ||
    !candidates.has(symbol) ||
    !group.includes(symbol) ||
    !group.every((id) => candidates.has(id)) ||
    !/^[a-z0-9.-]{1,253}$/i.test(page.hostname)
  )
    throw Error("Unapproved widget parameters");
  const chosen = group.map((id) => candidates.get(id)!);
  const symbols = chosen.map(([s, d]) => ({ s, d }));
  const tabs = [{ title: "Markets", symbols }];
  const common = {
    width: "100%",
    height: "100%",
    locale: "en",
    colorTheme: dark ? "dark" : "light",
  };
  const options = {
    "advanced-chart": {
      symbol,
      autosize: true,
      interval: "D",
      timezone: "Asia/Kolkata",
      theme: common.colorTheme,
      allow_symbol_change: false,
      hide_side_toolbar: true,
      hide_top_toolbar: true,
      compareSymbols: [],
      studies: ["STD;Moving_Average"],
    },
    "ticker-tape": {
      symbols: chosen.map(([proName, title]) => ({ proName, title })),
      displayMode: "adaptive",
    },
    "market-overview": { tabs, showChart: true },
    "stock-heatmap": {
      dataSource: "SPX500",
      grouping: "sector",
      blockSize: "market_cap_basic",
      blockColor: "change",
    },
    screener: {
      market: "india",
      defaultScreen: "most_capitalized",
      defaultColumn: "overview",
    },
    "forex-cross-rates": { currencies: ["USD", "INR", "EUR", "GBP", "JPY"] },
    "crypto-coins-heatmap": {
      dataSource: "Crypto",
      blockSize: "market_cap_calc",
      blockColor: "change",
    },
    "symbol-info": { symbol },
    "symbol-overview": {
      symbols: [[candidates.get(symbol)![1], symbol + "|1D"]],
      chartType: "area",
      autosize: true,
    },
    "technical-analysis": { symbol, interval: "1D", showIntervalTabs: true, isTransparent: false },
    financials: { symbol, displayMode: "regular" },
    events: { countryFilter: "in,us", importanceFilter: "0,1" },
    "market-quotes": {
      symbolsGroups: Array.from(new Set(chosen.map((i) => i[2])), (name) => ({
        name,
        symbols: chosen
          .filter((i) => i[2] === name)
          .map(([id, displayName]) => ({ name: id, displayName })),
      })),
    },
    timeline: { feedMode: "market", market: "stock", displayMode: "regular" },
  }[name];
  const settings = {
    ...common,
    ...options,
    utm_source: page.hostname,
    utm_medium: "widget_new",
    utm_campaign: name,
    "page-uri": page.uri.replace(/^https?:\/\//, ""),
  };
  return (
    widgetHost +
    "/embed-widget/" +
    name +
    "/?locale=en#" +
    encodeURIComponent(JSON.stringify(settings))
  );
}
