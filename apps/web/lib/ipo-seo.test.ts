import { test } from "node:test";
import assert from "node:assert/strict";
import type { Ipo } from "@filing-desk/shared";
import { ipoDescription, ipoQuestions, ipoTitle } from "./ipo-seo.ts";
const base = {
  company_name: "Example Limited", status: "open", description: "About.",
  open_date: "2026-12-22", close_date: "2026-12-24", allotment_date: "2026-12-28", listing_date: "2026-12-30",
  price_low: 134, price_high: 142, lot_size: 105, issue_size_rupees: 4990000000,
} as unknown as Ipo;
test("IPO titles follow the stage of the issue", () => {
  assert.equal(ipoTitle(base), "Example IPO: Price Band, Dates, Lot Size");
  assert.equal(ipoTitle({ ...base, status: "closed" }, true), "Example IPO: Allotment Date, Listing Date, Subscription");
  assert.equal(ipoTitle({ ...base, status: "listed" }), "Example IPO: Issue Price, Listing Date, Lot Size");
});
test("IPO text never mentions a missing field", () => {
  const bare = { ...base, open_date: null, close_date: null, allotment_date: null, listing_date: null, price_low: null, price_high: null, lot_size: null, issue_size_rupees: null } as Ipo;
  assert.equal(ipoTitle(bare), "Example IPO");
  assert.equal(ipoDescription(bare), "About.");
  assert.deepEqual(ipoQuestions(bare), []);
});
test("IPO facts and minimum cost are stated from the record", () => {
  assert.match(ipoDescription(base)!, /issue size ₹499 crore/);
  const answers = ipoQuestions(base).map(([, a]) => a).join(" ");
  assert.match(answers, /105 shares.*₹14,910/);
  assert.doesNotMatch(answers, /tentative|recorded minimum/);
  assert.match(ipoQuestions({ ...base, minimum_lots: 2 }).map(([, a]) => a).join(" "), /2 lots, which costs ₹29,820/);
});
