import { test } from "node:test";
import { strict as assert } from "node:assert";
import { calculate, createDeskClient } from "./index.ts";
test("zero-rate EMI repays principal and zero-rate SIP preserves contributions", () => {
  assert.equal(
    calculate("emi", { amount: 120000, years: 1, rate: 0 }).value,
    10000,
  );
  assert.equal(
    calculate("sip", { amount: 1000, years: 2, rate: 0 }).value,
    24000,
  );
  assert.equal(
    calculate("stepup", { amount: 1000, years: 2, rate: 0, step: 10 }).value,
    25200,
  );
});
test("CAGR supports losses and compound growth", () => {
  assert.equal(
    calculate("cagr", { amount: 100, target: 121, years: 2 }).value.toFixed(2),
    "10.00",
  );
  assert.equal(
    calculate("cagr", { amount: 100, target: 50, years: 1 }).value,
    -50,
  );
});
test("goal planning inverts end-of-month SIP", () => {
  const monthly = calculate("goal", {
    target: 1000000,
    rate: 12,
    years: 10,
  }).value;
  assert.ok(
    Math.abs(
      calculate("sip", { amount: monthly, rate: 12, years: 10 }).value -
        1000000,
    ) < 0.01,
  );
});
test("IPO arithmetic preserves paise and validates shares", () => {
  assert.equal(calculate("ipo", { amount: 108.5, shares: 1200 }).value, 130200);
  assert.throws(() => calculate("ipo", { amount: 108.5, shares: 1.5 }));
  assert.throws(() => calculate("ipo", { amount: 0, shares: 1 }));
  assert.throws(() => calculate("ipo", { amount: 1e10, shares: 1e7 }));
});
test("invalid or unbounded inputs are rejected", () => {
  assert.throws(() => calculate("sip", { years: 0 }));
  assert.throws(() => calculate("compound", { amount: Infinity }));
  assert.throws(() => calculate("sip", { years: 51 }));
});
test("public client rejects malformed and unexpected responses", async () => {
  const client = createDeskClient("https://example.invalid", async () =>
    Response.json({ state: "demo" }),
  );
  await assert.rejects(() => client.snapshot());
});
test("IPO application covers multiple required lots", () => {
  assert.equal(
    calculate("ipo", { amount: 108.5, shares: 1200, lots: 2 }).value,
    260400,
  );
  assert.throws(() =>
    calculate("ipo", { amount: 108.5, shares: 1200, lots: 1.5 }),
  );
});

test("simple returns include cash income and permit a total loss", () => {
  assert.equal(
    calculate("returns", { amount: 100, target: 90, income: 5 }).value,
    -5,
  );
  assert.equal(calculate("returns", { amount: 100, target: 0 }).value, -100);
  assert.throws(() => calculate("returns", { amount: 0 }));
});
test("retirement withdrawals begin immediately and discount later expenses", () => {
  assert.equal(
    calculate("retirement", { amount: 100, years: 2, horizon: 3 }).value,
    3600,
  );
  const plan = calculate("retirement", {
    amount: 100,
    years: 1,
    horizon: 2,
    inflation: 5,
    rate: 5,
  });
  assert.equal(plan.value, 2520);
  assert.equal(plan.points.length, 2);
  assert.throws(() => calculate("retirement", { horizon: 0 }));
});
