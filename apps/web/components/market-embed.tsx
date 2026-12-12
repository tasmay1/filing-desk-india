"use client";
import { useState, useEffect } from "react";
import {
  collections,
  embed,
  widgetNames,
  type WidgetName,
  type Panel,
  type Placement,
} from "@/lib/widgets";

export function MarketEmbed({
  names,
  symbols,
  timing,
  placement,
}: Panel & { placement: Placement }) {
  const [name, choose] = useState(names[0]),
    [symbol, select] = useState(symbols[0]),
    [nonce, load] = useState(""),
    [dark, setDark] = useState(false);
  const grouped = ["ticker-tape", "market-quotes", "market-overview"].includes(
    name,
  );
  const single = !grouped && !collections.has(name);
  const compact = placement === "ticker" || placement === "compact";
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
        : symbols.map((s) => s + " · " + timing[s]).join(" / ");
  return (
    <section
      className={"panel pad market-embed tv-" + placement}
      aria-label={widgetNames[name]}
    >
      <h2>{widgetNames[name]}</h2>
      <p className="note">TradingView · {labels}</p>
      <div className="examples">
        {names.length > 1 && (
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
        )}
        {single && (
          <select
            aria-label="Instrument"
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
      </div>
      {nonce && (
        <iframe
          title={widgetNames[name]}
          loading="lazy"
          width="100%"
          height={name === "ticker-tape" ? 130 : compact ? 360 : 550}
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
      {nonce && (
        <a
          className="link"
          rel="noopener noreferrer"
          target="_blank"
          href="https://www.tradingview.com/"
        >
          Open TradingView ↗
        </a>
      )}
    </section>
  );
}
