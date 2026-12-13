"use client";
import { useState, useEffect } from "react";
import {
  collections,
  embed,
  instruments,
  tradingViewSymbolUrl,
  widgetNames,
  type WidgetName,
  type Panel,
  type Placement,
} from "@/lib/widgets";

const instrumentNames = new Map<string, string>(
  instruments.map(([symbol, title]) => [symbol, title]),
);
const heights: Partial<Record<WidgetName, number>> = {
  "ticker-tape": 112,
  "market-overview": 410,
  "symbol-overview": 350,
  "symbol-info": 210,
  financials: 570,
};

export function MarketEmbed({
  names,
  symbols,
  timing,
  placement,
  autoLoad = false,
}: Panel & { placement: Placement; autoLoad?: boolean }) {
  const [name, choose] = useState(names[0]),
    [symbol, select] = useState(symbols[0]),
    [nonce, load] = useState(""),
    [dark, setDark] = useState(false);
  useEffect(() => {
    if (!autoLoad) return;
    const token = document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce;
    if (token) {
      setDark(document.documentElement.dataset.theme === "dark");
      load(token);
    }
  }, [autoLoad]);
  const grouped = ["ticker-tape", "market-quotes", "market-overview"].includes(
    name,
  );
  const single = !grouped && !collections.has(name);
  useEffect(() => {
    if (!nonce) return;
    const observer = new MutationObserver(() =>
      setDark(document.documentElement.dataset.theme === "dark"),
    );
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, [nonce]);
  const labels = collections.has(name)
    ? timing[name]
    : single
      ? timing[symbol]
      : Array.from(new Set(symbols.map((s) => timing[s]))).length === 1
        ? timing[symbol]
        : symbols.map((s) => instrumentNames.get(s) + " · " + timing[s]).join(" / ");
  const heading = autoLoad && name === "stock-heatmap" ? "S&P 500 stock heatmap" : widgetNames[name];
  return (
    <section
      className={"panel pad market-embed tv-" + placement}
      aria-label={heading}
    >
      <h2>{heading}</h2>
      <p className="note">TradingView · {labels}</p>
      <div className="examples">
        {names.length > 1 && (
          <select
            aria-label="Widget"
            value={name}
            onChange={(e) => {
              choose(e.target.value as WidgetName);
            }}
          >
            {names.map((n) => (
              <option key={n} value={n}>
                {widgetNames[n]}
              </option>
            ))}
          </select>
        )}
        {single && symbols.length > 1 && (
          <select
            aria-label="Instrument"
            value={symbol}
            onChange={(e) => {
              select(e.target.value);
            }}
          >
            {symbols.map((s) => (
              <option key={s} value={s}>{instrumentNames.get(s)}</option>
            ))}
          </select>
        )}
        <button
          type="button"
          onClick={() => {
            if (nonce) {
              load("");
              return;
            }
            const token =
              document.querySelector<HTMLScriptElement>("script[nonce]")?.nonce;
            if (token) {
              setDark(document.documentElement.dataset.theme === "dark");
              load(token);
            }
          }}
        >
          {nonce ? "Close widget" : "Load from TradingView"}
        </button>
        <a
          className="link"
          rel="noopener noreferrer"
          target="_blank"
          href={(single && tradingViewSymbolUrl(symbol)) || "https://www.tradingview.com/"}
        >
          Open TradingView ↗
        </a>
      </div>
      {nonce && (
        <iframe
          title={heading}
          loading="lazy"
          width="100%"
          height={heights[name] ?? 530}
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="no-referrer"
          srcDoc={embed(
            name,
            symbol,
            dark,
            nonce,
            grouped ? symbols : [symbol],
          )}
        />
      )}
    </section>
  );
}
