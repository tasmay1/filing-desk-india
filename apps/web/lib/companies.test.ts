import { test } from "node:test";
import assert from "node:assert/strict";
import type { Desk } from "@filing-desk/shared";
import { companies, companyIndexable, companyKey, companyPath, companyRecords, companyTags, companyIndex, filingGroups } from "./companies.ts";
import { companyProfiles } from "./company-profiles.ts";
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
test("every profile has one page and only secure official links", () => {
  const keys = companyProfiles.map((p) => companyKey(p.name));
  assert.equal(new Set(keys).size, keys.length);
  for (const p of companyProfiles) {
    assert.ok(Object.keys(p.links).length >= 2, p.name);
    for (const link of Object.values(p.links)) assert.equal(new URL(link).protocol, "https:");
  }
});
test("symbols and short names reach the profile page", () => {
  const empty = { news: [], filings: [], ipos: [] };
  const { names, keyOf } = companyIndex(empty, companyProfiles);
  assert.equal(names.size, companyProfiles.length);
  for (const [short, key] of [
    ["SBI", "state-bank-of-india"],
    ["TCS", "tata-consultancy-services"],
    ["L&T", "larsen-and-toubro"],
    ["DRREDDY", "dr-reddys-laboratories"],
    ["Infosys", "infosys"],
  ]) {
    assert.equal(keyOf(short), key);
    assert.ok(names.has(key));
  }
  // A profile alone holds no published records, so it stays out of search.
  assert.equal(companyIndexable(companyRecords(empty as unknown as Desk, "SBI", companyProfiles)), false);
  assert.equal(companyRecords(desk, "HDFCBANK", companyProfiles).news.length, 1);
});
test("filings are grouped once each", () => {
  const groups = filingGroups([
    { category: "financial_results", title: "Q2 results" },
    { category: "annual-report", title: "FY26" },
    { category: "disclosure", title: "Form 20-F for the year" },
    { category: "general", title: "Outcome: unaudited financial results" },
    { category: "board_meeting", title: "Board meeting to consider financial results" },
  ]);
  assert.deepEqual(
    [groups.results.length, groups.annual.length, groups.other.length],
    [2, 2, 1],
  );
});
