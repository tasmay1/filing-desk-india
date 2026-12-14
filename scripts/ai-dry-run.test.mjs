import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

const run = (...args) =>
  spawnSync(process.execPath, ["scripts/ai-dry-run.mjs", ...args], {
    encoding: "utf8",
    env: { PATH: process.env.PATH, AI_ENABLED: "false" },
  });

test("offline dry run validates a saved reply without network or database", () => {
  const ok = run("--kind", "filing", "--text", "scripts/fixtures/ai/filing.txt", "--response", "scripts/fixtures/ai/filing-response.json");
  assert.equal(ok.status, 0, ok.stderr);
  const out = JSON.parse(ok.stdout);
  assert.equal(out.dry_run, true);
  assert.equal(out.accepted, true);
  assert.equal(out.record.category, "dividend");
  assert.ok(!("verified_at" in out.record));
});

test("live dry run refuses to start without the server AI switches", () => {
  const off = run("--kind", "filing", "--text", "scripts/fixtures/ai/filing.txt");
  assert.equal(off.status, 2);
  assert.match(off.stderr, /AI_ENABLED/);
});
