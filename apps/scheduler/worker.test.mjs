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

test("the Cloudflare runtime supports rejecting redirects and defaults to a private paused timer", async () => {
  const { readFile } = await import("node:fs/promises");
  const config = await readFile(new URL("./wrangler.toml", import.meta.url), "utf8");
  assert.match(config, /^compatibility_flags\s*=\s*\[.*"fetch_redirect_error".*\]/m);
  assert.match(config, /^workers_dev\s*=\s*false$/m);
  assert.match(config, /^preview_urls\s*=\s*false$/m);
  assert.match(config, /^PAUSED\s*=\s*"true"$/m);
  const minutes = config.match(/^crons = \["([\d,]+) \* \* \* \*", "\*\/5 \* \* \* \*"\]$/m)[1].split(",").map(Number);
  assert.equal(minutes.length, 4);
  minutes.forEach((n,i) => assert.equal((minutes[(i+1)%4]-n+60)%60,15));
  await assert.rejects(trigger(env, () => new Response(null, { status: 302 })), /302/);
});

test("IPO collection has a separate paused switch and signed route", async () => {
  assert.equal(await trigger(env, () => assert.fail(), true), "paused");
  assert.equal(await trigger({ ...env, IPO_MARKETS_ENABLED: "true" }, (url, init) => {
    assert.equal(url.pathname, "/api/jobs/ipo-markets");
    assert.equal(init.headers.Authorization, "Bearer " + env.CRON_SECRET);
    return Response.json({ state: "idle" });
  }, true), "idle");
});
