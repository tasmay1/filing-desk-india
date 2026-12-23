import { test } from "node:test";
import assert from "node:assert/strict";
import { calculate, type CalculatorKind } from "../../../packages/shared/src/index.ts";
import { calculatorBySlug, calculatorPages } from "./calculator-pages.ts";
test("every calculator has a unique page and a working example", () => {
  const kinds = Object.keys(calculatorPages) as CalculatorKind[];
  assert.equal(new Set(kinds.map((k) => calculatorPages[k].slug)).size, kinds.length);
  for (const kind of kinds) {
    const page = calculatorPages[kind];
    assert.equal(calculatorBySlug(page.slug), kind);
    assert.ok(calculate(kind, page.example.inputs).value > 0, kind);
    assert.ok(page.description.length <= 160, kind + " description");
  }
  assert.equal(calculatorBySlug("nope"), undefined);
});
