import { test } from "node:test";
import { strict as assert } from "node:assert";
import { embed, widgetPermission, widgetNames } from "./widgets.ts";
test("widget allowlists are staging-only and exclude recommendations", () => {
  const list = Object.keys(widgetNames).join(",") + ",technical-analysis";
  for (const stage of ["beta", "production", undefined])
    assert.equal(widgetPermission(stage, "true", list, "BSE:TCS"), null);
  assert.equal(widgetPermission("staging", "false", list, "BSE:TCS"), null);
  const allowed = widgetPermission(
    "staging",
    "true",
    list,
    "BSE:TCS,NSE:NIFTY",
  );
  assert.deepEqual(allowed?.symbols, ["BSE:TCS"]);
  assert.equal(allowed?.names.length, 10);
  for (const name of allowed!.names) {
    const html = embed(name, "BSE:TCS", false, "1234567890abcdef");
    assert.ok(
      html.includes(
        "https://s3.tradingview.com/external-embedding/embed-widget-" +
          name +
          ".js",
      ),
    );
    assert.ok(html.includes("tradingview-widget-copyright"));
  }
  assert.throws(() => embed("financials", "<script>", true, "abc"));
});
