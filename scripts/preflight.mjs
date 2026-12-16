import assert from "node:assert/strict";
const env = process.env;
const stage = env.DEPLOYMENT_STAGE;
const requireSetting = (key, min = 1) =>
  assert.ok((env[key]?.trim().length ?? 0) >= min, "Missing or short " + key);
assert.equal(process.versions.node.split(".")[0], "24");
assert.ok(
  ["staging", "beta", "production"].includes(stage),
  "Explicit deployment stage required",
);
assert.ok(
  /^https:\/\/[\w.-]+$/.test(env.NEXT_PUBLIC_SITE_URL),
  "Canonical HTTPS site required",
);
assert.ok(
  /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(env.NEXT_PUBLIC_SUPABASE_URL),
  "Expected a hosted Supabase origin",
);
assert.ok(
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.startsWith("sb_publishable_"),
  "Use a publishable key",
);
assert.ok(
  env.FILING_DESK_DEMO !== "true" && !env.SOURCE_ARCHIVE_PATH,
  "Remove the preview and ZIP settings",
);
assert.ok(
  env.IPO_SUBSCRIPTIONS_ENABLED !== "true",
  "Subscription rights are not released",
);
assert.ok(
  Number.isInteger(Number(env.PORT)) && +env.PORT > 0 && +env.PORT < 65536,
  "Require the platform PORT",
);
for (const key of Object.keys(env))
  if (/^NEXT_PUBLIC_.*(SECRET|TOKEN|PASSWORD|SERVICE_ROLE|PRIVATE)/.test(key))
    throw Error("Privileged configuration in browser environment");
if (stage === "staging") requireSetting("STAGING_PASSWORD", 24);
if (stage === "beta") {
  assert.equal(
    env.RELEASE_APPROVED,
    "false",
    "Beta requires an explicit release hold",
  );
  requireSetting("TURNSTILE_SITE_KEY");
  requireSetting("CRON_SECRET", 32);
  for (const key of [
    "REGISTRATION_ENABLED",
    "AUTH_GOOGLE_ENABLED",
    "COLLECTION_ENABLED",
    "RAZORPAY_TEST_ENABLED",
  ])
    assert.ok(env[key] !== "true", key + " must remain disabled in beta");
  // Beta AI serves only the MFA admin extraction assistant and must use a
  // confirmed free project; this matches deploymentReady() in lib/config.ts.
  assert.ok(
    env.AI_ENABLED !== "true" || env.GEMINI_FREE_PROJECT_CONFIRMED === "true",
    "AI_ENABLED in beta requires GEMINI_FREE_PROJECT_CONFIRMED=true",
  );
}
// Scoped official-source collectors run in beta and in non-commercial production,
// matching nonCommercialStage() in apps/web/lib/widgets.ts.
const nonCommercial =
  stage === "beta" || (stage === "production" && env.MONETIZATION_ENABLED !== "true");
if (env.INDIA_RSS_ENABLED === "true" || env.BLS_CALENDAR_ENABLED === "true") {
  assert.ok(nonCommercial, "Scoped feeds require beta or non-commercial production");
  assert.equal(
    env.BOARD_RSS_ENABLED,
    "true",
    "Require scoped beta feed controls",
  );
}
if (env.BOARD_RSS_ENABLED === "true") {
  assert.ok(nonCommercial, "Scoped feeds require beta or non-commercial production");
  requireSetting("SUPABASE_SERVICE_ROLE_KEY", 24);
  assert.equal(env.FEED_ALLOWED_HOSTS, "www.federalreserve.gov");
}
if (stage === "production") {
  for (const key of [
    "RELEASE_APPROVED",
    "SECURITY_REVIEWED",
    "CONTENT_APPROVED",
    "POLICIES_APPROVED",
  ])
    assert.ok(env[key] === "true", key + " required");
  requireSetting("TURNSTILE_SITE_KEY");
  assert.ok(
    env.RAZORPAY_TEST_ENABLED !== "true" && !env.RAZORPAY_KEY_SECRET,
    "Remove sandbox billing",
  );
}
if (env.COLLECTION_ENABLED === "true") {
  requireSetting("CRON_SECRET", 32);
  requireSetting("SUPABASE_SERVICE_ROLE_KEY", 24);
  requireSetting("FEED_ALLOWED_HOSTS");
}
if (env.AI_ENABLED === "true") {
  requireSetting("GEMINI_API_KEY", 20);
  assert.ok(
    env.GEMINI_FREE_PROJECT_CONFIRMED === "true" &&
      (env.COLLECTION_ENABLED === "true" || nonCommercial),
    "Free-only AI must be confirmed",
  );
}
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const get = async (path) => {
  const res = await fetch(url + "/rest/v1/" + path, {
    headers: { apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY },
    redirect: "error",
    signal: AbortSignal.timeout(12000),
  });
  assert.ok(res.ok, "Check Supabase API and migrations");
  return res.json();
};
if (stage === "beta") {
  const guarded = await get("rpc/registration_guard_active");
  assert.equal(
    guarded,
    true,
    "Install the invitation-only registration guard before beta",
  );
}
if (stage === "production") {
  // Warn only: a failed preflight takes the site down. The UI switch
  // (REGISTRATION_ENABLED) and the database switch (public_registration flag)
  // should agree, or visitors see a sign-up form that the database refuses.
  const guarded = await get("rpc/registration_guard_active");
  const uiOpen = env.REGISTRATION_ENABLED === "true";
  if (uiOpen && guarded === true)
    console.warn(
      "Warning: REGISTRATION_ENABLED is on but the database still blocks sign-ups (public_registration flag off)",
    );
  if (!uiOpen && guarded === false)
    console.warn(
      "Warning: the database accepts sign-ups but REGISTRATION_ENABLED is off",
    );
}
const settings = await get("site_settings?select=key,value");
assert.ok(
  settings.some((s) => s.key === "plans") &&
    settings.every((s) => ["plans", "contact"].includes(s.key)),
  "Check public settings policy",
);
if (stage === "production") {
  const contact = settings.find((s) => s.key === "contact")?.value;
  for (const k of [
    "email",
    "operator",
    "address",
    "grievance_email",
    "grievance_officer",
  ])
    assert.ok(contact?.[k]?.trim(), "Missing publisher field " + k);
  for (const table of ["articles", "ipos"])
    assert.ok(
      (await get(table + "?select=id&limit=1")).length,
      "Missing reviewed public " + table,
    );
}
console.log("Configuration checks passed for " + stage);
