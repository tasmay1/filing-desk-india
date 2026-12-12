import assert from "node:assert/strict";

// Only run on the password-protected loopback test. Never fetch a vendor script or price.
export async function checkWidgetLoader(page, origin) {
  assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
  // Verify the real rendered frame contract offline. Provider execution requires
  // separate permission and an online test and is not asserted here.
  for (const [path, slot] of [
    ["/", "ticker"],
    ["/markets", "markets"],
    ["/companies/mtnl", "company"],
  ]) {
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
      assert.deepEqual(
        await group
          .locator('select[aria-label="Instrument"] option')
          .allTextContents(),
        ["BSE:MTNL"],
      );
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
  console.log(
    "PASS offline widget placement, lazy frame creation, attribution and mobile sizing",
  );
}
