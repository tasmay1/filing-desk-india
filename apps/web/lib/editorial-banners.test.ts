import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { storyBanner } from "./format.ts";

test("all 20 editorial banners are reachable and exist", () => {
  const cases = [
    ["markets", "", "market-update"],
    ["markets", "Nifty rallies", "market-rally"],
    ["markets", "Sensex falls", "market-decline"],
    ["ipo", "", "ipo"],
    ["ipos", "IPO subscription update", "ipo-subscription"],
    ["ipos", "IPO allotment", "ipo-allotment"],
    ["ipos", "IPO listing", "ipo-listing"],
    ["corporate", "", "corporate-filings"],
    ["corporate", "Quarterly results", "quarterly-results"],
    ["corporate", "Dividend announced", "dividends"],
    ["economy", "RBI policy decision", "rbi-policy"],
    ["economy", "Federal Reserve decision", "fed-policy"],
    ["economy", "CPI inflation", "inflation"],
    ["economy", "", "economic-calendar"],
    ["government_policies", "Union Budget", "union-budget"],
    ["banking", "", "banking-finance"],
    ["commodities", "", "commodities"],
    ["currency", "", "currency"],
    ["global_markets", "", "global-markets"],
    ["sebi", "", "sebi-regulation"],
  ];
  const manifest = JSON.parse(readFileSync(new URL("../public/editorial-banners/manifest.json", import.meta.url), "utf8"));
  const selected = cases.map(([category, headline, id]) => {
    const path = storyBanner(category, headline);
    assert.equal(path, "/editorial-banners/" + id + ".svg");
    assert.ok(existsSync(new URL("../public" + path, import.meta.url)));
    return path;
  });
  assert.deepEqual(selected.sort(), manifest.map((entry: { url: string }) => entry.url).sort());
});

test("category is authoritative, unknown and mixed directions are neutral", () => {
  assert.equal(storyBanner("banking", "Fed raises rates"), "/editorial-banners/banking-finance.svg");
  assert.equal(storyBanner("US Federal Reserve"), "/editorial-banners/fed-policy.svg");
  assert.equal(storyBanner("markets", "Nifty gains while Sensex falls"), "/editorial-banners/market-update.svg");
  assert.equal(storyBanner("unknown"), "/editorial-banners/market-update.svg");
  assert.equal(storyBanner("__proto__"), "/editorial-banners/market-update.svg");
  assert.equal(storyBanner(""), "/editorial-banners/market-update.svg");
});
