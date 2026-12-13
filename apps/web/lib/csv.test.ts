import { test } from "node:test";
import assert from "node:assert/strict";
import { csvText } from "./csv.ts";

test("portfolio CSV keeps user text in one literal cell", () => {
  assert.equal(csvText('A, "B"'), '"A, ""B"""');
  for (const marker of ["=", "+", "-", "@", "＝"])
    assert.equal(csvText("\t " + marker + "1"), '"\'' + marker + '1"');
});
