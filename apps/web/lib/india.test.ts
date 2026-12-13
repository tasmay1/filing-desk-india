import test from "node:test";
import assert from "node:assert/strict";
import { indiaFeeds, indiaMetadata, indiaProvider } from "./india.ts";

const url =
  "https://www.rbi.org.in/scripts/BS_PressReleaseDisplay.aspx?prid=64116";
const stamp = "Fri, 04 Dec 2026 12:00:00";
function xml(link = url, day = stamp, title = "Source link") {
  return (
    "<rss><channel><item><title>" +
    title +
    "</title><link>" +
    link +
    "</link><description><![CDATA[discard this body]]></description><pubDate>" +
    day +
    "</pubDate></item></channel></rss>"
  );
}
test("Indian feeds match exact endpoints and only retain metadata", () => {
  assert.equal(indiaProvider(indiaFeeds.rbi), "rbi");
  assert.equal(indiaProvider(indiaFeeds.ogd + "?extra"), undefined);
  const [item] = indiaMetadata(xml(), "rbi");
  assert.deepEqual(item, {
    title: "Source link",
    source_day: "2026-12-04",
    source_url: url.replace("/scripts/", "/Scripts/"),
    source_stamp: stamp,
  });
});
test("Legacy RBI item links yield the same HTTPS URL without permitting HTTP feeds", () => {
  const legacy = url.replace("https:", "http:");
  assert.equal(
    indiaProvider(indiaFeeds.rbi.replace("https:", "http:")),
    undefined,
  );
  assert.deepEqual(
    indiaMetadata(xml(legacy), "rbi"),
    indiaMetadata(xml(), "rbi"),
  );
  for (const bad of [
    legacy.replace(".in/", ".in.example.invalid/"),
    legacy.replace("64116", "64116&amp;x=1"),
    legacy.replace("/scripts/", "/redirect/"),
  ])
    assert.throws(() => indiaMetadata(xml(bad), "rbi"), /INVALID_RBI_LINK/);
});
test("Only selected catalogue entries are retained, with canonical HTTPS links", () => {
  const link =
    "http://www.data.gov.in/catalog/udyam-registration-msme-registration";
  const [lead] = indiaMetadata(
    xml(
      link,
      "Mon, 10/25/2021 - 17:05",
      '<a href="https://example.invalid">Udyam</a>',
    ),
    "ogd",
  );
  assert.equal(lead.title, "Udyam");
  assert.equal(lead.source_day, "2021-10-25");
  assert.equal(lead.source_url, link.replace("http:", "https:"));
  assert.throws(() =>
    indiaMetadata(xml(link + "-other", "Mon, 10/25/2021 - 17:05"), "ogd"),
  );
});
test("Reject offsite links, query extensions, unparseable dates, HTML and entities", () => {
  for (const input of [
    xml(url.replace(".org.in", ".org.in.example.invalid")),
    xml(url + "#x"),
    xml(url, "Fri, 31 Feb 2026 12:00:00"),
    xml(url, stamp.replace("Fri", "Sat")),
    xml(url, stamp, "<![CDATA[<a>click</a>]]>"),
    "<!DOCTYPE rss>" + xml(),
  ])
    assert.throws(() => indiaMetadata(input, "rbi"));
});
