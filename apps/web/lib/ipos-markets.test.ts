import assert from "node:assert/strict";
import { test } from "node:test";
import { biddingHours, enrichIssue, parseCatalog, parseSubscription, subscriptionTargets } from "./ipos-markets.ts";

const now = new Date("2026-12-11T06:05:00Z");
const rawIssue = {
  name: "Test IPO", slug: "test-ipo", board: "sme", offer_type: "ipo",
  open: "2026-12-10", close: "2026-12-12", listing: null, stage: "open",
  band: "₹100 - ₹120", size: 12.52,
};
const issue = parseCatalog({ generated: now.toISOString(), issues: [rawIssue] }, now)[0];
const row = {
  name: rawIssue.name, slug: rawIssue.slug, board: "sme", as_of: "2026-12-11T06:00:00Z",
  total_bid: 100, total_times: 2, lower_bound_times: 1.4,
  basis: "exact", categories: { RII: { times: 0 }, NII: { times: 1.3 }, sNII: { times: 1.2 } },
};

test("catalog maps stage, crores and band without reading market status or non-IPO issues", () => {
  const records = parseCatalog({
    generated: now.toISOString(),
    issues: [rawIssue, rawIssue, { ...rawIssue, slug: "debt", offer_type: "ncd" },
      { ...rawIssue, slug: "future-ipo", open: "2026-12-14", close: "2026-12-16", status: "active" }],
  }, now);
  assert.equal(records.length, 2);
  assert.equal(records.find(record => record.slug === "future-ipo")?.status, "upcoming");
  assert.equal(issue.issue_size_rupees, 125_200_000);
  assert.equal(issue.price_high, 120);
  assert.equal(enrichIssue(issue, {
    slug: issue.slug, board: issue.segment, display: "TEST IPO",
    lot_size: 1000, allotment_date: "2026-12-14",
  }).lot_size, 1000);
});
test("subscription totals respect the basis and partial feeds stay unpublished", () => {
  assert.equal(parseSubscription(row, issue, now)?.total_multiple, 2);
  assert.equal(parseSubscription(row, issue, now)?.retail_multiple, 0);
  assert.equal(parseSubscription(row, issue, now)?.small_hni_multiple, 1.2);
  assert.equal(parseSubscription(row, issue, now)?.big_hni_multiple, null);
  const lower = parseSubscription({ ...row, basis: "lower_bound" }, issue, now);
  assert.equal(lower?.total_multiple, null);
  assert.equal(lower?.lower_bound_multiple, 1.4);
  assert.equal(parseSubscription({ ...row, bse_exchange_only: true }, issue, now), null);
  assert.equal(parseSubscription({ ...row, subscription_pending: true }, issue, now), null);
  assert.equal(parseSubscription({ ...row, as_of: "unknown" }, issue, now), null);
  assert.equal(parseSubscription({ ...row, name: "Other issuer" }, issue, now), null);
});
test("polling windows and manifest allowlist exclude offsite paths and closed-hour live reads", () => {
  assert.equal(biddingHours(now), true);
  assert.equal(biddingHours(new Date("2026-12-12T06:05:00Z")), false);
  const data = { issues: [{ ...row, path: "/api/v1/subscription/TESTIPO.json" },
    { ...row, path: "https://example.invalid/api/v1/subscription/a.json" }] };
  assert.equal(subscriptionTargets(data, [issue], now, true).length, 1);
  assert.equal(subscriptionTargets(data, [issue], now, false).length, 0);
  const close = new Date("2026-12-11T12:00:00Z");
  assert.equal(subscriptionTargets(data, [{ ...issue, close_date: "2026-12-11" }], close, false).length, 1);
});
