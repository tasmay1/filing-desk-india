import assert from "node:assert/strict";

// Only run on the password-protected loopback test. Never fetch a vendor script or price.
export async function checkWidgetLoader(page, origin, hasCompany) {
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  const paths = [
    ["/", "ticker"],
    ["/markets", "markets"],
    ...(hasCompany ? [["/companies/mtnl", "company"]] : []),
  ];
  try {
    for (const [path, slot] of paths) {
      await page.goto(origin + path);
      const group = page.locator(".tv-" + slot);
      await group.waitFor({ timeout: 10000 });
      await page.waitForSelector("html[data-ready]");
      assert.equal(await page.locator(".market-embed iframe").count(), 0);
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
      );
      if (slot === "ticker") {
        assert.equal(await page.locator(".tv-global,.tv-compact").count(), 2);
      }
      if (slot === "company") {
        assert.equal(await group.getByRole("combobox", { name: "Instrument" }).count(), 0);
        assert.equal(
          await group.locator('option[value="technical-analysis"]').count(),
          0,
        );
      }
      await page.context().setOffline(true);
      await group.getByRole("button", { name: "Load from TradingView" }).click();
      const frame = group.locator("iframe");
      const doc = await frame.getAttribute("srcdoc");
      const script = slot === "ticker" ? "ticker-tape" : "advanced-chart";
      assert.ok(
        doc.includes(
          "https://s3.tradingview.com/external-embedding/embed-widget-" +
            script +
            ".js",
        ),
      );
      assert.equal(await frame.getAttribute("loading"), "lazy");
      assert.ok(
        await frame.evaluate((node) =>
          node.srcdoc.includes(
            'nonce="' + document.querySelector("script[nonce]").nonce + '"',
          ),
        ),
      );
      assert.match(
        await frame.getAttribute("srcdoc"),
        /tradingview-widget-copyright/,
      );
      assert.doesNotMatch(
        await frame.getAttribute("sandbox"),
        /allow-same-origin/,
      );
      assert.match(await group.innerText(), /End of day/);
      if (slot === "markets" || slot === "company") {
        const next = slot === "markets" ? "screener" : "symbol-overview";
        await group.getByRole("combobox", { name: "Widget" }).selectOption(next);
        assert.ok((await frame.getAttribute("srcdoc")).includes("embed-widget-" + next));
        if (slot === "markets") assert.match(await group.innerText(), /Delayed/);
      }
      await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
      await page.waitForFunction(
        (selector) => document.querySelector(selector)?.srcdoc.includes('"colorTheme":"dark"'),
        ".tv-" + slot + " iframe",
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        ),
        false,
      );
      await group.getByRole("button", { name: "Close widget" }).click();
      assert.equal(await group.locator("iframe").count(), 0);
      await page.context().setOffline(false);
    }
  } finally {
    await page.context().setOffline(false);
  }
  console.log(
    "PASS offline widget frame configuration, lazy loading, controls, theme, attribution and sizing",
  );
}
