export const widgetNames = {
  "ticker-tape": "Ticker tape",
  "advanced-chart": "Interactive chart",
  "market-overview": "Market overview",
  "stock-heatmap": "Stock heatmap",
  screener: "Stock screener",
  "symbol-info": "Symbol information",
  financials: "Fundamentals",
  events: "Economic calendar",
  "market-quotes": "Global markets",
  timeline: "Financial news",
} as const;
export type WidgetName = keyof typeof widgetNames;
const candidates = ["BSE:SENSEX", "BSE:RELIANCE", "BSE:TCS", "BSE:INFY"];
export function widgetPermission(
  stage: string | undefined,
  approved: string | undefined,
  widgets = "",
  symbols = "",
) {
  if (stage !== "staging" || approved !== "true") return null;
  const names = Object.keys(widgetNames).filter((n) =>
    widgets.split(",").includes(n),
  ) as WidgetName[];
  const allowed = candidates.filter((s) => symbols.split(",").includes(s));
  if (!names.length || !allowed.length) return null;
  return { names, symbols: allowed };
}
export function embed(
  name: WidgetName,
  symbol: string,
  dark: boolean,
  nonce: string,
) {
  if (
    !Object.hasOwn(widgetNames, name) ||
    !candidates.includes(symbol) ||
    !/^[-a-zA-Z0-9+/=_]{12,120}$/.test(nonce)
  )
    throw Error("Unapproved widget parameters");
  const symbols = [{ s: symbol, d: symbol }],
    tabs = [{ title: "India", symbols }],
    common = {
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
    },
    "ticker-tape": {
      symbols: [{ proName: symbol, title: symbol }],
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
    "symbol-info": { symbol },
    financials: { symbol, displayMode: "regular" },
    events: { countryFilter: "in,us", importanceFilter: "0,1" },
    "market-quotes": {
      symbolsGroups: [
        {
          name: "Indices",
          symbols: [{ name: "FOREXCOM:SPXUSD" }, { name: "FOREXCOM:UKXGBP" }],
        },
      ],
    },
    timeline: { feedMode: "market", market: "stock", displayMode: "regular" },
  }[name];
  const config = JSON.stringify({ ...common, ...options }).replaceAll(
    "<",
    "\\u003c",
  );
  return (
    '<!doctype html><html lang="en"><meta charset="utf-8"><style>body{margin:0;height:100vh}.tradingview-widget-container{height:100%}.tradingview-widget-container__widget{height:calc(100% - 34px)}a{color:#4179c9;font:14px sans-serif}</style><body><div class="tradingview-widget-container"><div class="tradingview-widget-container__widget"></div><div class="tradingview-widget-copyright"><a href="https://www.tradingview.com/" rel="noopener nofollow" target="_blank">Track markets on TradingView</a></div><script async nonce="' +
    nonce +
    '" src="https://s3.tradingview.com/external-embedding/embed-widget-' +
    name +
    '.js">' +
    config +
    "</script></div></body></html>"
  );
}
