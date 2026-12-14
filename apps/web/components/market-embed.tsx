"use client";
import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  collections,
  widgetUrl,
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
const noSubscription = () => () => {};
const readPage = () => location.hostname + "\n" + location.href;
const readDark = () => document.documentElement.dataset.theme === "dark";
function subscribeTheme(update: () => void) {
  const observer = new MutationObserver(update);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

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
  host,
  serverDark = false,
}: Panel & { placement: Placement; autoLoad?: boolean; host?: string; serverDark?: boolean }) {
  const [name, choose] = useState(names[0]),
    [symbol, select] = useState(symbols[0]),
    [opened, setOpened] = useState<boolean | null>(null);
  // With the request host from the server, the page key is identical during
  // server rendering and hydration, so the iframe ships in the initial HTML and
  // starts loading before the app's JavaScript runs. Without it, the frame
  // waits for hydration to read location.
  const pathname = usePathname();
  const serverPage = host ? host.replace(/:\d+$/, "") + "\n" + host + pathname : "";
  const pageKey = useSyncExternalStore(
    noSubscription,
    host ? () => serverPage : readPage,
    () => serverPage,
  );
  const dark = useSyncExternalStore(subscribeTheme, readDark, () => serverDark);
  const [hostname, uri] = pageKey.split("\n");
  const loaded = !!pageKey && (opened ?? autoLoad);
  const grouped = ["ticker-tape", "market-quotes", "market-overview"].includes(
    name,
  );
  const single = !grouped && !collections.has(name);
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
            setOpened(!loaded);
          }}
        >
          {loaded ? "Close widget" : "Load from TradingView"}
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
      {loaded && (
        <iframe
          title={heading}
          loading="lazy"
          width="100%"
          height={heights[name] ?? 530}
          style={{ border: 0, display: "block" }}
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
          referrerPolicy="strict-origin-when-cross-origin"
          // src is set by revealFramesScript (lib/widgets.ts) once the frame is
          // in the visible document, so a streamed frame loads only once.
          data-tv-src={widgetUrl(name, symbol, dark, { hostname, uri }, grouped ? symbols : [symbol])}
        />
      )}
      {loaded && (
        <p className="note">
          <a href="https://www.tradingview.com/" rel="noopener noreferrer nofollow" target="_blank">
            Track markets on TradingView
          </a>
        </p>
      )}
    </section>
  );
}
