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
      const src = await frame.getAttribute("src");
      const widget = slot === "ticker" ? "ticker-tape" : "advanced-chart";
      assert.ok(
        src.startsWith("https://www.tradingview-widget.com/embed-widget/" + widget + "/?locale=en#"),
      );
      assert.equal(await frame.getAttribute("srcdoc"), null);
      assert.equal(await frame.getAttribute("loading"), "lazy");
      const settings = JSON.parse(decodeURIComponent(new URL(src).hash.slice(1)));
      assert.equal(settings.utm_source, "127.0.0.1");
      assert.equal(settings["page-uri"], origin.replace(/^https?:\/\//, "") + path);
      assert.match(await group.innerText(), /Track markets on TradingView/);
      // allow-same-origin is safe only because the frame is cross-origin to the site.
      assert.match(await frame.getAttribute("sandbox"), /allow-same-origin/);
      assert.notEqual(new URL(src).origin, origin);
      assert.match(await group.innerText(), /End of day/);
      if (slot === "markets" || slot === "company") {
        const next = slot === "markets" ? "screener" : "symbol-overview";
        await group.getByRole("combobox", { name: "Widget" }).selectOption(next);
        assert.ok((await frame.getAttribute("src")).includes("/embed-widget/" + next + "/"));
        if (slot === "markets") assert.match(await group.innerText(), /Delayed/);
      }
      await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
      await page.waitForFunction(
        (selector) => decodeURIComponent(document.querySelector(selector)?.src ?? "").includes('"colorTheme":"dark"'),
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
