import { test } from "node:test";
import assert from "node:assert/strict";
import { blsCalendar } from "./bls.ts";
const sample = (stamp: string) =>
  [
    "BEGIN:VCALENDAR",
    "BEGIN:VEVENT",
    "CLASS:PUBLIC",
    "SUMMARY:Producer Price Index",
    "DTSTART;TZID=US-Eastern:" + stamp,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
test("BLS release keys match existing entries, with Eastern DST and no approval", () => {
  const [a] = blsCalendar(sample("20261215T083000"), Date.parse("2026-12-13"));
  assert.equal(a.starts_at, "2026-12-15T13:30:00.000Z");
  assert.equal(a.source_event_key, "us_ppi-2026-12-15");
  assert.ok(!("verified_at" in a));
  assert.equal(
    blsCalendar(sample("20260715T083000"), Date.parse("2026-07-13"))[0]
      .starts_at,
    "2026-07-15T12:30:00.000Z",
  );
  assert.throws(() => blsCalendar(sample("20261101T013000")));
  assert.throws(() => blsCalendar(sample("20260308T023000")));
  assert.throws(() =>
    blsCalendar(
      sample("20261215T083000").replace("CLASS:PUBLIC", "CLASS:PRIVATE"),
    ),
  );
});

import { dailyFeed, feedError } from "./feed.ts";
import { blsFeed } from "./bls.ts";
import { indiaFeeds } from "./india.ts";
test("daily provider limits are exact and only diagnostic codes leave the HTTP client", () => {
  assert.equal(dailyFeed(blsFeed), true);
  assert.equal(dailyFeed(indiaFeeds.ogd), true);
  assert.equal(dailyFeed(indiaFeeds.rbi), false);
  assert.equal(dailyFeed(blsFeed + "?q=1"), false);
  assert.equal(feedError(403), "FEED_HTTP_403");
  assert.equal(feedError(302), "FEED_HTTP_302");
  assert.equal(feedError(200, "gzip"), "UNSUPPORTED_ENCODING");
  assert.equal(feedError(200, "identity", "2000001"), "FEED_TOO_LARGE");
  assert.equal(feedError(200), undefined);
});
