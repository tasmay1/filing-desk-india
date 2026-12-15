import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

// Beta settings that pass every offline check. The script then stops at the
// Supabase request, which fails here; only the offline assertions are tested.
const beta = {
  PATH: process.env.PATH,
  PORT: "3000",
  DEPLOYMENT_STAGE: "beta",
  NEXT_PUBLIC_SITE_URL: "https://beta.example.invalid",
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
  RELEASE_APPROVED: "false",
  TURNSTILE_SITE_KEY: "configured",
  CRON_SECRET: "x".repeat(32),
};
const run = (extra) =>
  spawnSync(process.execPath, ["scripts/preflight.mjs"], {
    encoding: "utf8",
    env: { ...beta, ...extra },
  }).stderr;

test("beta preflight allows admin AI only with a confirmed free project and key", () => {
  assert.match(run({ AI_ENABLED: "true" }), /requires GEMINI_FREE_PROJECT_CONFIRMED/);
  assert.match(
    run({ AI_ENABLED: "true", GEMINI_FREE_PROJECT_CONFIRMED: "true" }),
    /Missing or short GEMINI_API_KEY/,
  );
  const ok = run({
    AI_ENABLED: "true",
    GEMINI_FREE_PROJECT_CONFIRMED: "true",
    GEMINI_API_KEY: "k".repeat(39),
  });
  assert.doesNotMatch(ok, /AI_ENABLED|GEMINI|Free-only/);
  assert.match(run({ COLLECTION_ENABLED: "true" }), /COLLECTION_ENABLED must remain disabled in beta/);
});

test("non-commercial production keeps the scoped feeds and admin AI", () => {
  const production = {
    DEPLOYMENT_STAGE: "production",
    RELEASE_APPROVED: "true",
    SECURITY_REVIEWED: "true",
    CONTENT_APPROVED: "true",
    POLICIES_APPROVED: "true",
    BOARD_RSS_ENABLED: "true",
    INDIA_RSS_ENABLED: "true",
    BLS_CALENDAR_ENABLED: "true",
    FEED_ALLOWED_HOSTS: "www.federalreserve.gov",
    SUPABASE_SERVICE_ROLE_KEY: "s".repeat(40),
    AI_ENABLED: "true",
    GEMINI_FREE_PROJECT_CONFIRMED: "true",
    GEMINI_API_KEY: "k".repeat(39),
  };
  const ok = run(production);
  assert.doesNotMatch(ok, /Scoped feeds|Free-only|required|Remove sandbox|Explicit deployment stage/);
  assert.match(run({ ...production, MONETIZATION_ENABLED: "true" }), /Scoped feeds require beta or non-commercial production/);
  assert.match(run({ ...production, POLICIES_APPROVED: "false" }), /POLICIES_APPROVED required/);
});
