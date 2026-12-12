import { test } from "node:test";
import { strict as assert } from "node:assert";
import type { Desk, Filing } from "@filing-desk/shared";
import { library, queryLibrary, references, comparisons } from "./research.ts";
import { buildBriefing } from "./digest.ts";
test("research excludes demo data, unsolicited advice and unsupported answers", () => {
  const rows = library({ state: "demo" } as Desk);
  assert.ok(
    rows.every((p) => p.kind === "Glossary" && p.url.startsWith("https://")),
  );
  assert.match(queryLibrary(rows, "What is CPI?", "All")![0].title, /CPI/);
  assert.equal(queryLibrary(rows, "Should I buy an IPO?", "All"), null);
  assert.deepEqual(queryLibrary(rows, "missing", "All"), []);
  assert.deepEqual(queryLibrary(rows, "CPI", "Filings"), []);
});
test("filing citations require verification and comparisons match period, unit and basis", () => {
  const record = {
    document_url: "https://example.invalid/doc.pdf",
    source: { name: "Source" },
    document_references: [
      {
        page: 2,
        topic: "Test",
        document: "filing",
        excerpt: "Quoted",
        metric: {
          name: "metric",
          unit: "unit",
          period: "period",
          value: "value",
          basis: "basis",
        },
      },
    ],
  } as unknown as Filing;
  assert.deepEqual(references(record), []);
  const [a] = references({
    ...record,
    company_name: "A",
    verified_at: "2026-12-01",
  });
  assert.ok(a.url.endsWith("#page=2"));
  const b = { ...a, company: "B" };
  assert.equal(comparisons([a, b]).length, 1);
  for (const k of ["basis", "period", "unit"])
    assert.deepEqual(
      comparisons([a, { ...b, metric: { ...b.metric!, [k]: "other" } }]),
      [],
    );
});
test("briefing respects India midnight, followed symbols and tracked issues", () => {
  const desk = {
    state: "available",
    news: [],
    filings: [{ id: "f", symbol: "X", announced_at: "2026-12-01T18:30:00Z" }],
    events: [
      {
        category: "ipo",
        id: "issue-open",
        starts_at: "2026-12-02T00:00:00+05:30",
      },
    ],
  } as unknown as Desk;
  assert.deepEqual(buildBriefing(desk, {}, ["X"], ["issue"], "2026-12-02"), []);
  assert.equal(
    buildBriefing(
      desk,
      { disclosures: true, ipos: true },
      ["X"],
      ["issue"],
      "2026-12-02",
    ).length,
    2,
  );
  assert.deepEqual(
    buildBriefing(
      desk,
      { disclosures: true, ipos: true },
      [],
      [],
      "2026-12-02",
    ),
    [],
  );
});
import { previewFeatures } from "./capabilities.ts";
test("staging entitlement simulation cannot issue paid access", () => {
  const flags = "ads,pro,ad-free,advanced-alerts,research";
  for (const stage of ["production", "beta", undefined]) {
    const caps = previewFeatures(stage, flags, true);
    assert.equal(Object.values(caps).some(Boolean), false);
  }
  assert.equal(previewFeatures("staging", flags, false).pro, false);
  assert.equal(previewFeatures("staging", flags, true).adPlacement, false);
  assert.equal(previewFeatures("staging", flags, true).liveBilling, false);
});
