import { test } from "node:test";
import assert from "node:assert/strict";
import worker, { trigger } from "./worker.js";
const env = {
  SITE_ORIGIN: "https://example.invalid",
  CRON_SECRET: "x".repeat(40),
  PAUSED: "false",
};
test("paused by default and rejects unsafe destinations", async () => {
  assert.equal(await trigger({}, () => assert.fail()), "paused");
  for (const SITE_ORIGIN of [
    "http://example.invalid",
    "https://example.invalid/other",
    "https://u@example.invalid",
  ])
    await assert.rejects(
      trigger({ ...env, SITE_ORIGIN }, () => assert.fail()),
      /origin/,
    );
  await worker.scheduled(null, {}, { waitUntil: (p) => p });
});
test("one authenticated call and surfaced failures", async () => {
  let calls = 0;
  assert.equal(
    await trigger(env, (url, init) => {
      calls++;
      assert.equal(url.href, env.SITE_ORIGIN + "/api/jobs/collect");
      assert.equal(init.method, "POST");
      assert.equal(init.headers.Authorization, "Bearer " + env.CRON_SECRET);
      assert.equal(init.redirect, "error");
      assert.ok(init.signal);
      return Response.json({ state: "complete" });
    }),
    "complete",
  );
  assert.equal(calls, 1);
  await assert.rejects(
    trigger(env, () => new Response(null, { status: 403 })),
    /403/,
  );
  await assert.rejects(
    trigger(env, () => Response.json({ state: "partial" })),
    /incomplete/,
  );
});
