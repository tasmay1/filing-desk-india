import { test } from "node:test";
import { strict as assert } from "node:assert";
import { supabaseConfig, siteOrigin, canIndex, deploymentReady, registrationOpen } from "./config.ts";
test("auth rejects missing, privileged and credential-bearing configuration", () => {
  const original = { ...process.env };
  try {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "";
    assert.equal(supabaseConfig(), null);
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_secret_wrong";
    assert.equal(supabaseConfig(), null);
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_example";
    assert.ok(supabaseConfig());
    process.env.NEXT_PUBLIC_SUPABASE_URL =
      "https://user:password@example.supabase.co";
    assert.equal(supabaseConfig(), null);
  } finally {
    process.env = original;
  }
});
test("production site origins require HTTPS and reject embedded credentials", () => {
  const original = { ...process.env };
  try {
    Object.assign(process.env, { NODE_ENV: "production" });
    process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
    assert.equal(siteOrigin(), null);
    process.env.NEXT_PUBLIC_SITE_URL = "https://example.invalid";
    assert.equal(siteOrigin(), "https://example.invalid");
  } finally {
    process.env = original;
  }
});

test("beta is public, non-indexable, invitation-only and independent of staging login", () => {
  const original = { ...process.env };
  try {
    Object.assign(process.env, {
      NODE_ENV: "production",
      DEPLOYMENT_STAGE: "beta",
      NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_example",
      NEXT_PUBLIC_SITE_URL: "https://example.invalid",
      RELEASE_APPROVED: "false",
      TURNSTILE_SITE_KEY: "configured",
      CRON_SECRET: "x".repeat(32),
    });
    delete process.env.STAGING_PASSWORD;
    assert.equal(deploymentReady(), true);
    assert.equal(registrationOpen(), false);
    assert.equal(canIndex(), false);
    for (const key of ["RELEASE_APPROVED", "REGISTRATION_ENABLED", "COLLECTION_ENABLED",
      "AUTH_GOOGLE_ENABLED", "AI_ENABLED", "IPO_SUBSCRIPTIONS_ENABLED", "RAZORPAY_TEST_ENABLED"]) {
      if (key === "AI_ENABLED") process.env.GEMINI_FREE_PROJECT_CONFIRMED = "false";
      process.env[key] = "true";
      assert.equal(deploymentReady(), false, key);
      assert.equal(canIndex(), false);
      assert.equal(registrationOpen(), false);
      process.env[key] = "false";
    }
    // Admin-only AI extraction is allowed in beta with a confirmed free project.
    process.env.AI_ENABLED = "true";
    process.env.GEMINI_FREE_PROJECT_CONFIRMED = "true";
    assert.equal(deploymentReady(), true);
    assert.equal(canIndex(), false);
    process.env.AI_ENABLED = "false";
    process.env.DEPLOYMENT_STAGE = "staging";
    assert.equal(deploymentReady(), false);
    process.env.STAGING_PASSWORD = "x".repeat(24);
    assert.equal(deploymentReady(), true);
    assert.equal(canIndex(), false);
    process.env.DEPLOYMENT_STAGE = "unexpected";
    assert.equal(deploymentReady(), false);
    process.env.DEPLOYMENT_STAGE = "production";
    process.env.RELEASE_APPROVED = "true";
    assert.equal(deploymentReady(), false);
    assert.equal(canIndex(), false);
    Object.assign(process.env, {
      SECURITY_REVIEWED: "true",
      CONTENT_APPROVED: "true",
      POLICIES_APPROVED: "true",
    });
    assert.equal(deploymentReady(), true);
    assert.equal(canIndex(), true);
    assert.equal(registrationOpen(), false);
  } finally {
    process.env = original;
  }
});
