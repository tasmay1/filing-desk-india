import { test } from "node:test";
import assert from "node:assert/strict";
import type { Quote } from "@filing-desk/shared";
import { seriesFor, coordinates, change } from "./markets.ts";
import { parseRecord } from "./editor.ts";

const point = (minute: number, value: string, source_id = "A"): Quote => ({
  symbol: "TEST",
  display_name: "Test",
  value,
  change_percent: null,
  currency: "INR",
  frequency: "delayed",
  source_id,
  observed_at: new Date(minute * 60000).toISOString(),
});
test("market series keep one provider, currency and frequency, sort by observation time and reject invalid values", () => {
  const [s] = seriesFor([
    point(1, "4"),
    point(2, "5", "B"),
    point(7, "8"),
    point(8, "NaN"),
    { ...point(5, "6"), currency: "USD" },
    { ...point(6, "7"), frequency: "real_time" },
    point(3, "2"),
    point(7, "8"),
  ]);
  assert.equal(s.last.value, "8");
  assert.deepEqual(
    s.points.map((p) => p.value),
    ["4", "2", "8"],
  );
  assert.deepEqual(coordinates(s.points, 60, 60), [
    { x: 0, y: 40 },
    { x: 20, y: 60 },
    { x: 60, y: 0 },
  ]);
});
test("flat quotes stay centred and missing changes remain unknown", () => {
  assert.deepEqual(coordinates([point(0, "1"), point(1, "1")], 100, 40), [
    { x: 0, y: 20 },
    { x: 100, y: 20 },
  ]);
  assert.equal(change(null), "—");
  assert.equal(change("-0.2351"), "-0.24%");
  assert.equal(change("0.45"), "+0.45%");
});
test("market editor preserves decimal precision and negative changes", () => {
  const form = new FormData();
  for (const [k, v] of Object.entries({
    source_id: "11111111-1111-1111-1111-111111111111",
    symbol: "TEST",
    display_name: "Local test",
    frequency: "delayed",
    value: "200.12345678",
    change_percent: "-1.34",
    observed_at: "2026-01-01T00:00",
  }))
    form.set(k, v);
  const q = parseRecord("quotes", form);
  assert.equal(q.value, "200.12345678");
  assert.equal(q.change_percent, "-1.34");
  assert.equal(q.verified_at, null);
  form.set("value", "NaN");
  assert.throws(() => parseRecord("quotes", form));
});
