import { test } from "node:test";
import assert from "node:assert/strict";
import type { Desk } from "@filing-desk/shared";
import { companies, companyIndexable, companyKey, companyPath, companyRecords, companyTags } from "./companies.ts";
const desk = {
  news: [
    { companies: ["HDFCBANK"] },
    { companies: ["Harit Industries"] },
    { companies: ["Dasra Healthcare; Paptech Corp"] },
  ],
  filings: [{ company_name: "HDFC Bank Limited", symbol: "HDFCBANK" }],
  ipos: [{ company_name: "Harit Industries Limited" }],
} as unknown as Desk;
test("company spellings share one readable URL", () => {
  assert.equal(companyPath("Harit Industries Limited"), "/companies/harit-industries");
  assert.equal(companyPath("harit industries"), "/companies/harit-industries");
  assert.equal(companyKey("Dr. Reddy’s Laboratories Ltd."), "dr-reddys-laboratories");
  assert.equal(companyKey("Eco Fuel Systems (India) Limited"), "eco-fuel-systems-india");
  assert.equal(companyKey("Example Pvt. Ltd."), "example");
  assert.equal(companyKey("Limited"), "limited");
  // Keys are stable, so a canonical URL never redirects to itself.
  assert.equal(companyKey(companyKey("Harit Industries Limited")), "harit-industries");
});
test("symbols and combined tags resolve to single issuers", () => {
  assert.deepEqual([...companies(desk).keys()].sort(), [
    "dasra-healthcare", "harit-industries", "hdfc-bank", "paptech-corp",
  ]);
  assert.deepEqual(companyTags(["A; B", "a", ""]), ["A", "B"]);
  const bank = companyRecords(desk, "HDFCBANK");
  assert.equal(bank.news.length, 1);
  assert.equal(bank.filings.length, 1);
});
test("only companies with more than one story or filing are indexable", () => {
  assert.equal(companyIndexable(companyRecords(desk, "HDFC Bank")), true);
  assert.equal(companyIndexable(companyRecords(desk, "Harit Industries")), false);
});
