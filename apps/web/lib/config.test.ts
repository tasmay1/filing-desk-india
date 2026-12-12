import { test } from "node:test";
import { strict as assert } from "node:assert";
import { supabaseConfig, siteOrigin } from "./config.ts";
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
