import { test } from "node:test";
import { strict as assert } from "node:assert";
import { parseRecord } from "./editor.ts";
test("editor validates source IDs, URLs, JSON arrays and published time", () => {
  const form = new FormData();
  for (const [k, v] of Object.entries({
    headline: "Example",
    slug: "example",
    summary: "Original example",
    category: "economy",
    source_id: "11111111-1111-1111-1111-111111111111",
    source_url: "https://example.invalid/announcement",
    dedupe_key: "unique",
    status: "published",
    companies: '["Example Company"]',
  }))
    form.set(k, v);
  const parsed = parseRecord("news", form);
  assert.equal(parsed.status, "published");
  assert.ok(parsed.published_at);
  form.set("companies", "[42]");
  assert.throws(() => parseRecord("news", form));
  form.set("companies", "[]");
  form.set("source_url", "javascript:alert(1)");
  assert.throws(() => parseRecord("news", form));
});
test("unknown resources cannot select arbitrary tables", () =>
  assert.throws(() => parseRecord("user_roles", new FormData())));
