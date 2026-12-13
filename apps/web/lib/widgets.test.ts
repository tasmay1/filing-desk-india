import { test } from "node:test";
import assert from "node:assert/strict";
import {
  embed,
  instruments,
  widgetPermission,
  widgetNames,
  collections,
  freeBrandedEmbedsEnabled,
  freeBrandedPanel,
} from "./widgets.ts";

const all = Object.keys(widgetNames).join(",");
const nonce = "1234567890abcdef";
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
      const html = embed(name, panel.symbols[0], true, nonce, panel.symbols);
      assert.ok(
        html.includes(
          "https://s3.tradingview.com/external-embedding/embed-widget-" +
            name +
            ".js",
        ),
      );
      assert.match(html, /tradingview-widget-copyright/);
      assert.match(html, /"colorTheme":"dark"/);
      assert.ok(!html.includes("NSE:NIFTY"));
    }
  }
  assert.equal(seen.size, Object.keys(widgetNames).length - 1);
  assert.ok(!seen.has("technical-analysis"));
  assert.match(embed("technical-analysis", "BSE:MTNL", false, nonce), /embed-widget-technical-analysis/);
  assert.match(embed("symbol-overview", "BSE:MTNL", false, nonce), /"symbols":\[\["MTNL","BSE:MTNL\|1D"\]\]/);
  assert.throws(() => embed("financials", "<script>", true, nonce));
  assert.equal(
    widgetPermission("staging", "true", "screener", "BSE:TCS"),
    null,
  );
  assert.equal(
    widgetPermission("staging", "true", all, "BSE:TCS", "", "company", "MTNL"),
    null,
  );
});

test("owner-enabled branded embeds are restricted to the free beta", () => {
  assert.equal(freeBrandedEmbedsEnabled("beta", "true"), true);
  for (const stage of ["staging", "production", undefined]) {
    assert.equal(freeBrandedEmbedsEnabled(stage, "true"), false);
  }
  assert.equal(freeBrandedEmbedsEnabled("beta", undefined), false);
  const panel = freeBrandedPanel("markets")!;
  assert.deepEqual(panel.names, ["market-overview", "stock-heatmap", "advanced-chart"]);
  assert.ok(panel.symbols.includes("BSE:SENSEX"));
  assert.equal(panel.timing["BSE:SENSEX"], "End of day");
  assert.ok(!panel.symbols.some(s => s.startsWith("NSE:") || s.startsWith("NSEIX:")));
  assert.match(panel.timing["stock-heatmap"], /S&P 500/);
  assert.equal(freeBrandedPanel("company", "Unknown"), null);
  assert.match(embed("stock-heatmap", panel.symbols[0], false, nonce), /"dataSource":"SPX500"/);
});

test("homepage includes dedicated chart and stock heatmap", () => {
  const chart = freeBrandedPanel("home-chart")!;
  const heatmap = freeBrandedPanel("home-heatmap")!;
  assert.deepEqual(chart.names, ["advanced-chart"]);
  assert.deepEqual(heatmap.names, ["stock-heatmap"]);
  assert.match(heatmap.timing["stock-heatmap"], /S&P 500/);
  assert.ok(chart.symbols.includes("BSE:SENSEX"));
});
