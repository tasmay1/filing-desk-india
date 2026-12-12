"use client";
import { useState } from "react";
import { embed, widgetNames, type WidgetName } from "@/lib/widgets";
export function MarketEmbed({
  names,
  symbols,
}: {
  names: WidgetName[];
  symbols: string[];
}) {
  const [name, choose] = useState(names[0]),
    [symbol, select] = useState(symbols[0]),
    [doc, load] = useState("");
  return (
    <section className="panel pad market-embed">
      <h2>TradingView</h2>
      <p>
        Loading this panel connects to TradingView. BSE coverage is end of day.
        Other venues may be delayed or real time as labelled by the provider.
        Check the exchange and timestamp before using a quote.
      </p>
      <div className="examples">
        <select
          aria-label="Widget"
          value={name}
          onChange={(e) => {
            choose(e.target.value as WidgetName);
            load("");
          }}
        >
          {names.map((n) => (
            <option key={n} value={n}>
              {widgetNames[n]}
            </option>
          ))}
        </select>
        {![
          "events",
          "timeline",
          "market-quotes",
          "screener",
          "stock-heatmap",
        ].includes(name) && (
          <select
            aria-label="BSE symbol"
            value={symbol}
            onChange={(e) => {
              select(e.target.value);
              load("");
            }}
          >
            {symbols.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
        <button
          onClick={() => {
            const nonce =
              document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce;
            if (nonce)
              load(
                embed(
                  name,
                  symbol,
                  document.documentElement.dataset.theme === "dark",
                  nonce,
                ),
              );
          }}
        >
          Load widget
        </button>
      </div>
      {doc && (
        <iframe
          title={widgetNames[name]}
          loading="lazy"
          width="100%"
          height={name === "ticker-tape" ? 130 : 550}
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="no-referrer"
          srcDoc={doc}
        />
      )}
      <a
        className="link"
        rel="noopener noreferrer"
        target="_blank"
        href="https://www.tradingview.com/"
      >
        Widget unavailable? Visit TradingView ↗
      </a>
    </section>
  );
}
