import { test } from "node:test";
import assert from "node:assert/strict";
import { newsSitemapXml } from "./news-sitemap.ts";
const now = new Date("2026-12-15T10:00:00Z");
const items = [
  { slug: "fresh", headline: "RBI & banks <update>", published_at: "2026-12-15T09:00:00Z" },
  { slug: "old", headline: "Old", published_at: "2026-12-12T09:00:00Z" },
  { slug: "future", headline: "Future", published_at: "2026-12-16T09:00:00Z" },
  { slug: "none", headline: "None", published_at: null },
];
test("news sitemap lists only the last 48 hours and escapes titles", () => {
  const xml = newsSitemapXml(items, "https://filingdeskindia.net", now);
  assert.match(xml, /<loc>https:\/\/filingdeskindia\.net\/news\/fresh<\/loc>/);
  assert.match(xml, /RBI &amp; banks &lt;update&gt;/);
  assert.match(xml, /<news:publication_date>2026-12-15T09:00:00.000Z<\/news:publication_date>/);
  assert.ok(!xml.includes("/news/old") && !xml.includes("/news/future") && !xml.includes("/news/none"));
});
test("news sitemap is empty without an approved origin", () => {
  const xml = newsSitemapXml(items, "", now);
  assert.ok(xml.includes("<urlset") && !xml.includes("<url>"));
});
