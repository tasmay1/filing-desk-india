import { test } from "node:test";
import assert from "node:assert/strict";
import type { Desk } from "@filing-desk/shared";
import { companies, companyIndexable, companyKey, companyPath, companyRecords, companyTags, companyIndex, filingGroups } from "./companies.ts";
import { companyProfiles } from "./company-profiles.ts";
import { companyFigures } from "./company-figures.ts";
import { companyReports } from "./company-reports.ts";
import { firstLetter, incorporated, letters, listedCompanies } from "./listed.ts";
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
test("everyday names share the registered company's page", () => {
  const { names, keyOf } = companyIndex({
    news: [{ companies: ["OYO"] }, { companies: ["OYO (PRISM)"] }],
    filings: [],
    ipos: [{ company_name: "Oravel Stays Limited" }],
  } as unknown as Desk);
  assert.deepEqual([...names], [["oravel-stays", "Oravel Stays Limited"]]);
  assert.equal(keyOf("MTNL"), "mahanagar-telephone-nigam");
});
test("the listed directory is clean and every company has its own page", () => {
  assert.ok(listedCompanies.size > 4000);
  for (const [key, c] of listedCompanies) {
    assert.equal(companyKey(key), key);
    assert.match(c.lei, /^[A-Z0-9]{20}$/);
    assert.match(c.cin, /^(L\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6})?$/);
    assert.ok(letters.includes(firstLetter(c.name)), c.name);
  }
  for (const p of companyProfiles) assert.ok(listedCompanies.has(companyKey(p.name)), p.name);
  assert.equal(incorporated(listedCompanies.get("reliance-industries")!.cin), "1973");
});
test("report lists belong to a profile, are in order and link to PDFs", () => {
  const symbols = new Set(companyProfiles.map((p) => p.symbol));
  for (const [symbol, r] of Object.entries(companyReports)) {
    assert.ok(symbols.has(symbol) && r, symbol);
    const years = r.annual.map(([period]) => period);
    assert.deepEqual(years, [...new Set(years)].sort().reverse());
    for (const [period] of r.annual) assert.match(period, /^FY20\d\d-\d\d$/);
    const quarters = r.quarters.map(([period]) => period.slice(3) + period.slice(0, 2));
    assert.deepEqual(quarters, [...new Set(quarters)].sort().reverse());
    for (const href of [...r.annual.map((a) => a[1]), ...r.quarters.flatMap((q) => Object.values(q[1]))]) {
      const url = new URL(href);
      assert.equal(url.protocol, "https:");
      assert.match(url.pathname, /\.pdf$/i);
    }
  }
});
test("every profile says what the company does and links to real similar pages", () => {
  const known = new Set([...listedCompanies.keys(), ...companyProfiles.map((p) => companyKey(p.name))]);
  for (const p of companyProfiles) {
    assert.ok(p.about.length > 40 && p.about.length < 220, p.name);
    assert.doesNotMatch(p.about, /\d|largest|leading|best/i, p.name);
    assert.ok(p.similar.length >= 3, p.name);
    for (const other of p.similar) {
      assert.ok(known.has(companyKey(other)), other);
      assert.notEqual(companyKey(other), companyKey(p.name));
    }
  }
});
test("quarterly figures are complete and the summary matches the table", () => {
  for (const [symbol, f] of Object.entries(companyFigures)) {
    assert.ok(f && companyProfiles.some((p) => p.symbol === symbol));
    assert.equal(f.quarters.length, 8);
    const order = f.quarters.map(([period]) => period.slice(3) + period.slice(0, 2));
    assert.deepEqual(order, [...new Set(order)].sort());
    for (const [, values, filing] of f.quarters) {
      assert.match(filing, /^https:\/\/www\.sec\.gov\/Archives\/edgar\/data\//);
      for (const [, key] of f.rows) assert.ok(Number.isFinite(values[key]), symbol + key);
    }
    const [now, then] = [f.quarters[7][1], f.quarters[3][1]];
    const text = f.summary.join(" ");
    assert.ok(text.includes("₹" + now.profit.toLocaleString("en-IN") + " crore"), symbol);
    const pct = Math.abs(((now.profit - then.profit) / then.profit) * 100);
    assert.ok(text.includes(pct.toFixed(1) + "%") || text.includes(pct.toFixed(0) + "%"), symbol);
    const share = now.npa ?? now.margin;
    assert.ok(text.includes(share.toFixed(now.npa ? 2 : 1) + "%"), symbol);
  }
});
