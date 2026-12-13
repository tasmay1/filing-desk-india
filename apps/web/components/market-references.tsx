import { ArrowUpRight } from "lucide-react";
import { instruments, tradingViewSymbolUrl } from "@/lib/widgets";

const watchSymbols = new Set([
  "NSE:NIFTY", "BSE:SENSEX", "NSE:BANKNIFTY", "NSE:INDIAVIX",
  "SP:SPX", "NASDAQ:NDX", "TVC:GOLD", "NYMEX:CL1!", "FX_IDC:USDINR",
]);
const watch = instruments.filter(([symbol]) => watchSymbols.has(symbol));
const groups = ["Indices", "Commodities", "Currencies"];

export function MarketWatchLinks() {
  return watch.map(([symbol, name]) => (
    <a className="quote fd-market-reference" key={symbol} href={tradingViewSymbolUrl(symbol)!}
      target="_blank" rel="noopener noreferrer">
      <span>{name}</span><ArrowUpRight size={13} aria-hidden="true" />
    </a>
  ));
}

export function MarketReferences({ dashboard = false }: { dashboard?: boolean }) {
  return (
    <section className="panel pad fd-market-references" aria-label="Market references">
      <h2>{dashboard ? "Market tools" : "Market watch"}</h2>
      <p className="note">See prices and timing on TradingView. NSE and BSE embeds are unavailable here.</p>
      {groups.map((group) => (
        <details key={group} open={group === "Indices"}>
          <summary>{group}</summary>
          <ul className="fd-market-link-list">
            {watch.filter((entry) => entry[2] === group).map(([symbol, name]) => (
              <li key={symbol}>
                <a href={tradingViewSymbolUrl(symbol)!} target="_blank" rel="noopener noreferrer">
                  {name} <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </details>
      ))}
      {dashboard && (
        <ul className="fd-market-link-list">
          {[
            ["Stock screener", "/screener/"],
            ["Stock heatmap", "/heatmap/stock/"],
            ["India top gainers", "/markets/stocks-india/market-movers-gainers/"],
            ["India top losers", "/markets/stocks-india/market-movers-losers/"],
            ["India sector performance", "/markets/stocks-india/sectorandindustry-sector/"],
          ].map(([name, path]) => (
            <li key={path}>
              <a href={"https://www.tradingview.com" + path} target="_blank" rel="noopener noreferrer">
                {name} <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function CompanyMarketReference({ company }: { company: string }) {
  const instrument = instruments.find(([, title, group]) =>
    group === "Companies" && title.toLowerCase() === company.trim().toLowerCase());
  if (!instrument) return null;
  return (
    <section className="panel pad">
      <h2>Price chart and financials</h2>
      <p className="note">Embedded BSE data is unavailable here.</p>
      <a className="link" href={tradingViewSymbolUrl(instrument[0])!}
        target="_blank" rel="noopener noreferrer">
        View {instrument[1]} on TradingView ↗
      </a>
    </section>
  );
}
