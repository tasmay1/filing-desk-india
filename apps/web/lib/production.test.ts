import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFeed, pin } from "./feed.ts";
import { validateDraft } from "./newsroom.ts";
import { normalizeQuote } from "./providers.ts";
test("RSS, Atom and JSON keep source identity, dates and text only", () => {
  const atom =
    '<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>Update</title><link href="https://example.org/a"/><published>2026-01-02T12:00:00+05:30</published><summary><![CDATA[<b>Test</b>]]></summary></entry></feed>';
  const rss =
    "<rss><channel><item><title>Update</title><link>https://example.org/a</link><pubDate>Fri, 02 Jan 2026 06:30:00 GMT</pubDate><description>Test</description></item></channel></rss>";
  const [r] = parseFeed(atom, "atom");
  assert.deepEqual(parseFeed(rss, "rss"), [r]);
  assert.equal(r.summary, "Test");
  assert.equal(r.source_published_at, "2026-01-02T06:30:00.000Z");
  assert.deepEqual(parseFeed(JSON.stringify({ items: [r] }), "json"), [r]);
  for (const raw of [
    "<!DOCTYPE rss><rss/>",
    "<rss><item>&bad;</item></rss>",
    "<feed/>",
    rss.replace("https:", "javascript:"),
    "x".repeat(2000001),
  ])
    assert.throws(() => parseFeed(raw, "rss"));
  assert.throws(() => parseFeed('{"items":[0]}', "json"));
});
test("exact HTTPS hosts and the socket address are verified together", () => {
  const url = "https://example.org/a",
    allow = ["example.org"];
  for (const ip of [
    "169.254.169.254",
    "127.0.0.1",
    "192.168.1.1",
    "0.0.0.0",
    "::1",
    "100.64.20.2",
  ])
    assert.throws(() => pin(url, allow, ["8.8.8.8", ip]));
  for (const u of [
    "http://example.org",
    "https://example.org:8888",
    "https://example.org.test",
    "https://a@example.org",
  ])
    assert.throws(() => pin(u, allow, ["8.8.8.8"]));
  assert.equal(pin(url, allow, ["8.8.4.4"]).address, "8.8.4.4");
});
test("AI schema, source identity, unsupported numbers, advice and length", () => {
  const url = "https://example.org",
    source = "The board held a meeting on Monday.";
  const sample = {
    headline: "Meeting held",
    summary: (source + " ").repeat(10),
    source_url: url,
    why: source,
    facts: [source],
    sectors: [],
    companies: [],
    figures: [],
    importance: "medium",
    category: "policy",
  };
  assert.equal(validateDraft(sample, source, url).status, "draft");
  for (const patch of [
    { summary: source },
    { source_url: "https://other.com" },
    { companies: ["Other"] },
    { why: "Buy shares" },
    { facts: ["Returns grew 15%"] },
    { figures: [{ label: "Ratio", value: "15%" }] },
    { status: "published" },
  ])
    assert.throws(() => validateDraft({ ...sample, ...patch }, source, url));
});
test("market contract requires past dated decimal strings and known timing", () => {
  const q = {
    symbol: "NIFTY 50",
    value: "24.00",
    frequency: "delayed",
    observed_at: "2026-01-02T10:30:00Z",
  };
  assert.equal(normalizeQuote(q).value, q.value);
  for (const patch of [
    { frequency: "unknown" },
    { value: 23 },
    { observed_at: "2050-01-01T00:00:00Z" },
  ])
    assert.throws(() => normalizeQuote({ ...q, ...patch }));
});
import { signatureValid, testEntitled, sandbox } from "./payments.ts";
import { createHmac, randomBytes } from "node:crypto";
test("test webhooks authenticate exact bytes and entitlements expire", () => {
  const key = randomBytes(24).toString("hex"),
    body = Buffer.from('{"test":true}'),
    sig = createHmac("sha256", key).update(body).digest("hex");
  assert.ok(signatureValid(body, sig, key));
  assert.ok(!signatureValid(Buffer.from("{}"), sig, key));
  assert.ok(!signatureValid(body, "", key));
  assert.ok(!sandbox());
  assert.ok(!testEntitled({ state: "active", valid_until: "2000-01-01" }));
  assert.ok(!testEntitled({ state: "cancelled", valid_until: "2050-01-01" }));
});
