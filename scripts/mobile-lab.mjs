import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const origin = process.env.SITE_URL;
assert.match(origin, /^https:\/\/[\w.-]+$|^http:\/\/127\.0\.0\.1:\d+$/);
const count = Number(process.env.LAB_RUNS || 5);
assert.ok(Number.isInteger(count) && count > 0 && count <= 15);
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
});
const values = [];
try {
  for (let i = 0; i < count; i++) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    const session = await context.newCDPSession(page);
    await session.send("Network.enable");
    await session.send("Network.setCacheDisabled", { cacheDisabled: true });
    await session.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: 1600000 / 8,
      uploadThroughput: 750000 / 8,
      connectionType: "cellular4g",
    });
    await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.addInitScript(() => {
      window.results = { cls: 0 };
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) {
          window.results.lcp = Math.round(e.startTime);
          window.results.largest = e.element?.className || e.element?.tagName;
          window.results.asset = e.url ? new URL(e.url).pathname : "text";
        }
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((l) => {
        for (const e of l.getEntries())
          if (!e.hadRecentInput) window.results.cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    const r = await page.goto(origin, { waitUntil: "load", timeout: 60000 });
    assert.equal(r.status(), 200);
    await page.waitForSelector("html[data-ready]");
    await page.waitForTimeout(1700);
    const result = await page.evaluate(() => {
      const nav = performance.getEntriesByType("navigation")[0];
      return {
        ...window.results,
        ttfb: Math.round(nav.responseStart),
        fcp: Math.round(
          performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
        ),
        overflow: document.documentElement.scrollWidth > innerWidth,
        res: performance
          .getEntriesByType("resource")
          .filter((r) => /\.css|woff|webp|avif/.test(r.name))
          .map((r) => [
            r.name.split("/").pop().slice(0, 15),
            Math.round(r.startTime),
            Math.round(r.responseEnd),
            r.transferSize,
          ]),
      };
    });
    assert.ok(result.lcp > 0 && !result.overflow);
    values.push(result.lcp);
    if (i) delete result.res;
    console.log(JSON.stringify(result));
    await context.close();
  }
} finally {
  await browser.close();
}
values.sort((a, b) => a - b);
console.log(
  JSON.stringify({
    n: count,
    median: values[Math.ceil(count / 2) - 1],
    p75: values[Math.ceil(0.75 * count) - 1],
    max: values.at(-1),
  }),
);
