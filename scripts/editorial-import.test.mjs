import { test } from "node:test";
import assert from "node:assert/strict";
import { validateBatch } from "./editorial-import.mjs";
const event = {
  type: "event",
  source: "test",
  url: "https://example.invalid/calendar",
  date: "2020-01-01",
  key: "test",
  title: "Fixture",
  region: "india",
  verified: true,
  checkedAt: "2020-01-01T00:00:00Z",
};
const check = (rows) => validateBatch(JSON.stringify(rows));
const news = {
  type: "news",
  source: "test",
  url: "https://example.invalid/release",
  title: "Fixture",
  date: "2020-01-01",
  category: "federal_reserve",
  summary: "Fixture summary",
  impact: "Fixture impact",
  verified: true,
  checkedAt: "2020-01-01T00:00:00Z",
};
test("strict evidence, duplicates and conflicting revisions", () => {
  assert.equal(check([event, event]).duplicates, 1);
  for (const patch of [
    { date: "2020-02-31" },
    { status: "published" },
    { time: "24:02" },
    { verified: false },
    { verified_at: "now" },
    { checkedAt: "2999-01-01T00:00:00Z" },
    { url: "https://a:b@example.invalid/" },
    { url: "http://example.invalid/" },
    { type: "ipo" },
    { type: "filing" },
    { type: "news" },
  ])
    assert.throws(() => check([{ ...event, ...patch }]));
  assert.throws(() => check([event, { ...event, title: "Changed" }]));
});
test("news categories accept underscore separators and report the rejected field", () => {
  assert.equal(check([news]).rows[0].category, "federal_reserve");
  assert.throws(
    () => check([{ ...news, category: "Federal Reserve" }]),
    /Record 1, field category:/,
  );
});
