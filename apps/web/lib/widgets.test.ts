import { test } from "node:test";
import assert from "node:assert/strict";
import {
  widgetUrl,
  revealFramesScript,
  frameMargin,
  instruments,
  widgetPermission,
  widgetNames,
  collections,
  freeBrandedEmbedsEnabled,
  nonCommercialStage,
  freeBrandedPanel,
} from "./widgets.ts";

const all = Object.keys(widgetNames).join(",");
const page = { hostname: "filingdeskindia.net", uri: "https://filingdeskindia.net/" };
for (const [symbol, title] of instruments) {
  test(title + " · no public embed or inferred freshness", () => {
    for (const stage of ["beta", "production", undefined])
      assert.equal(
        widgetPermission(stage, "true", all, symbol, symbol + "=real_time"),
        null,
      );
    assert.equal(widgetPermission("staging", "false", all, symbol), null);
    const testPanel = widgetPermission("staging", "true", all, symbol);
    if (symbol.startsWith("BSE:"))
      assert.equal(testPanel?.timing[symbol], "End of day");
    else assert.equal(testPanel, null);
  });
}
test("narrow placements, timing labels and attribution survive isolated rendering", () => {
  const symbols = "BSE:MTNL,BSE:TCS,SP:SPX,NSE:NIFTY";
  const timings =
    "SP:SPX=delayed,NSE:NIFTY=real_time," +
    [...collections].map((s) => s + "=delayed").join(",");
  const seen = new Set<string>();
  for (const placement of [
    "markets",
    "company",
    "global",
    "ticker",
    "compact",
  ] as const) {
    const panel = widgetPermission(
      "staging",
      "true",
      all,
      symbols,
      timings,
      placement,
      "MTNL",
    )!;
    assert.ok(!panel.symbols.includes("NSE:NIFTY"));
    assert.equal(panel.timing["SP:SPX"], "Delayed");
    if (placement === "company") assert.deepEqual(panel.symbols, ["BSE:MTNL"]);
    if (placement === "global") assert.deepEqual(panel.symbols, ["SP:SPX"]);
    for (const name of panel.names) {
      seen.add(name);
      const url = widgetUrl(name, panel.symbols[0], true, page, panel.symbols);
      assert.ok(
        url.startsWith("https://www.tradingview-widget.com/embed-widget/" + name + "/?locale=en#"),
      );
      const settings = JSON.parse(decodeURIComponent(new URL(url).hash.slice(1)));
      assert.equal(settings.colorTheme, "dark");
      assert.equal(settings.utm_source, "filingdeskindia.net");
      assert.equal(settings["page-uri"], "filingdeskindia.net/");
      assert.ok(!url.includes("NIFTY"));
    }
  }
  assert.equal(seen.size, Object.keys(widgetNames).length - 1);
  assert.ok(!seen.has("technical-analysis"));
  assert.match(widgetUrl("technical-analysis", "BSE:MTNL", false, page), /embed-widget\/technical-analysis\//);
  assert.match(decodeURIComponent(widgetUrl("symbol-overview", "BSE:MTNL", false, page)), /"symbols":\[\["MTNL","BSE:MTNL\|1D"\]\]/);
  assert.throws(() => widgetUrl("financials", "<script>", true, page));
  assert.throws(() => widgetUrl("financials", "BSE:MTNL", true, { hostname: "a b", uri: "x" }));
  assert.equal(
    widgetPermission("staging", "true", "screener", "BSE:TCS"),
    null,
  );
  assert.equal(
    widgetPermission("staging", "true", all, "BSE:TCS", "", "company", "MTNL"),
    null,
  );
});

test("owner-enabled branded embeds are restricted to non-commercial stages", () => {
  assert.equal(freeBrandedEmbedsEnabled("beta", "true"), true);
  assert.equal(freeBrandedEmbedsEnabled("production", "true"), true);
  for (const stage of ["staging", "local", undefined]) {
    assert.equal(freeBrandedEmbedsEnabled(stage, "true"), false);
  }
  assert.equal(freeBrandedEmbedsEnabled("beta", undefined), false);
  assert.equal(freeBrandedEmbedsEnabled("production", "false"), false);
  assert.equal(nonCommercialStage("production", "true"), false);
  assert.equal(nonCommercialStage("beta", "true"), true);
  const panel = freeBrandedPanel("markets")!;
  assert.deepEqual(panel.names, ["market-overview", "stock-heatmap", "advanced-chart"]);
  assert.ok(panel.symbols.includes("BSE:SENSEX"));
  assert.equal(panel.timing["BSE:SENSEX"], "End of day");
  assert.ok(!panel.symbols.some(s => s.startsWith("NSE:") || s.startsWith("NSEIX:")));
  assert.match(panel.timing["stock-heatmap"], /S&P 500/);
  assert.equal(freeBrandedPanel("company", "Unknown"), null);
  assert.match(decodeURIComponent(widgetUrl("stock-heatmap", panel.symbols[0], false, page)), /"dataSource":"SPX500"/);
});

test("homepage includes dedicated chart and stock heatmap", () => {
  const chart = freeBrandedPanel("home-chart")!;
  const heatmap = freeBrandedPanel("home-heatmap")!;
  assert.deepEqual(chart.names, ["advanced-chart"]);
  assert.deepEqual(heatmap.names, ["stock-heatmap"]);
  assert.match(heatmap.timing["stock-heatmap"], /S&P 500/);
  assert.ok(chart.symbols.includes("BSE:SENSEX"));
});

// Runs revealFramesScript against minimal stand-ins for the DOM observers.
function frameHarness(withObserver = true) {
  const attrs = new Map<string, string>();
  const frame = {
    nodeType: 1,
    hidden: false,
    getAttribute: (k: string) => attrs.get(k) ?? null,
    setAttribute: (k: string, v: string) => attrs.set(k, v),
    closest: () => (frame.hidden ? {} : null),
    matches: () => true,
    querySelectorAll: () => [],
  };
  let mutate: (records: unknown[]) => void = () => {};
  let intersect: (entries: unknown[]) => void = () => {};
  const observed = new Set<unknown>();
  let margin = "";
  class MO { constructor(cb: typeof mutate) { mutate = cb; } observe() {} }
  class IO {
    constructor(cb: typeof intersect, o: { rootMargin: string }) { intersect = cb; margin = o.rootMargin; }
    observe(t: unknown) { observed.add(t); }
    unobserve(t: unknown) { observed.delete(t); }
  }
  new Function("document", "MutationObserver", "IntersectionObserver", revealFramesScript)(
    { documentElement: {} }, MO, withObserver ? IO : undefined,
  );
  return {
    frame, observed, margin: () => margin,
    add(url: string) { attrs.set("data-tv-src", url); mutate([{ type: "childList", addedNodes: [frame] }]); },
    change(url: string) { attrs.set("data-tv-src", url); mutate([{ type: "attributes", attributeName: "data-tv-src", target: frame }]); },
    near(yes = true) { intersect([{ isIntersecting: yes, target: frame }]); },
  };
}

test("widget frames load only when they come near the viewport", () => {
  const url = widgetUrl("advanced-chart", "SP:SPX", false, { hostname: "example.com", uri: "example.com/markets" });
  const h = frameHarness();
  h.add(url);
  assert.equal(h.frame.getAttribute("src"), null, "off-screen frame must not start loading");
  assert.ok(h.observed.has(h.frame));
  assert.equal(h.margin(), frameMargin);
  h.near(false);
  assert.equal(h.frame.getAttribute("src"), null);
  h.near();
  assert.equal(h.frame.getAttribute("src"), url);
  assert.ok(!h.observed.has(h.frame));
  // A theme switch after loading updates the frame straight away.
  const dark = widgetUrl("advanced-chart", "SP:SPX", true, { hostname: "example.com", uri: "example.com/markets" });
  h.change(dark);
  assert.equal(h.frame.getAttribute("src"), dark);
});

test("widget frames stay unloaded inside hidden streaming containers", () => {
  const url = widgetUrl("market-overview", "SP:SPX", false, { hostname: "example.com", uri: "example.com/" });
  const h = frameHarness();
  h.frame.hidden = true;
  h.add(url);
  assert.ok(!h.observed.has(h.frame));
  h.frame.hidden = false;
  h.add(url);
  h.near();
  assert.equal(h.frame.getAttribute("src"), url);
});

test("widget frames load at once without IntersectionObserver, and never from other hosts", () => {
  const url = widgetUrl("ticker-tape", "SP:SPX", false, { hostname: "example.com", uri: "example.com/" });
  const h = frameHarness(false);
  h.add("https://evil.example/embed-widget/x");
  assert.equal(h.frame.getAttribute("src"), null);
  h.add(url);
  assert.equal(h.frame.getAttribute("src"), url);
});
