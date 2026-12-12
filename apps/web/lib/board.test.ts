import { test } from "node:test";
import { strict as assert } from "node:assert";
import { boardMetadata } from "./board.ts";
test("Board draft scope excludes body, publication fields and third-party links", () => {
  const release = {
    source_url:
      "https://www.federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm",
    source_published_at: "2026-12-09T19:00:00Z",
    headline: "Federal Reserve issues FOMC statement",
    summary: "third-party",
    dedupe_key: "hash",
    slug: "release",
    status: "published",
  };
  const rows = boardMetadata([release, release]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].summary, release.headline);
  assert.ok(!("status" in rows[0]));
  for (const source_url of [
    "https://example.com/",
    release.source_url + "?url=x",
    release.source_url.replace("monetary", "other"),
  ])
    assert.throws(() => boardMetadata([{ ...release, source_url }]));
  assert.throws(() => boardMetadata([]));
});
