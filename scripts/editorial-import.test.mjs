import { test } from "node:test";
import assert from "node:assert/strict";
import { transaction } from "./editorial-import.mjs";
const article = {
  source: "pib",
  type: "news",
  url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2347826",
  title: "Editor's review",
  summary: "Review",
  impact: "Review",
  category: "economy",
  date: "2026-12-10",
  status: "published",
  verified_at: "now",
};
test("bulk import is private, bound to primary sources and deduplicated", () => {
  const sql = transaction([article, article]);
  assert.equal(sql.match(/insert into public.articles/g).length, 1);
  assert.match(sql, /Editor''s review/);
  assert.doesNotMatch(sql, /'published'|verified_at\s*=|update public.sources/);
  for (const update of [
    { url: "https://www.pib.gov.in.example.invalid/" },
    { url: "https://www.pib.gov.in/AllRelease.aspx" },
    { date: "2026-02-30" },
    { category: "x'" },
  ])
    assert.throws(() => transaction([{ ...article, ...update }]));
  assert.throws(() =>
    transaction([article, { ...article, summary: "Conflicting" }]),
  );
});
test("date-only schedules remain untimed, IPOs require RHP references", () => {
  const event = {
    ...article,
    type: "event",
    region: "india",
    key: "us_ppi-2026-12-15",
  };
  assert.match(transaction([event]), /23:59:59\+05:30',true/);
  assert.throws(() => transaction([{ ...event, time: "25:10" }]));
  assert.throws(() => transaction([{ ...article, type: "ipo" }]));
});
