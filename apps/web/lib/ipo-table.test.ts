import test from "node:test";
import assert from "node:assert/strict";
import { crore, issueWindow } from "./ipo-format.ts";

test("issue size is shown in crore, including database string values", () => {
  assert.equal(crore("11000000000.00"), "₹1,100 Cr");
  assert.equal(crore(540000000), "₹54 Cr");
  assert.equal(crore(null), "—");
});

test("issue window collapses the month when it is shared", () => {
  assert.equal(issueWindow("2026-12-17", "2026-12-21"), "17–21 Dec");
  assert.equal(issueWindow("2026-12-29", "2027-01-02"), "29 Dec – 2 Jan");
  assert.equal(issueWindow(null, null), "Unconfirmed");
});
