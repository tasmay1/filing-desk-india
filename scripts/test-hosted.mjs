// Read-only checks using a publishable key. Does not create accounts or send emails.
import assert from "node:assert/strict";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  apikey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
assert.ok(
  url?.match(/^https:\/\/[a-z0-9]+\.supabase\.co$/) &&
    apikey?.startsWith("sb_publishable_"),
  "Provide the project URL and publishable key",
);
async function get(path) {
  const r = await fetch(url + path, {
    headers: { apikey },
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  return r;
}
const settings = await get("/auth/v1/settings");
assert.equal(settings.status, 200);
const s = await settings.json();
console.log("Auth settings", {
  authProviderSignupSetting: !s.disable_signup,
  email: s.external.email,
  emailVerification: !s.mailer_autoconfirm,
  google: s.external.google,
  anonymous: s.external.anonymous,
});
assert.ok(
  s.external.email &&
    !s.mailer_autoconfirm &&
    !s.external.anonymous,
);
assert.ok([401, 403].includes((await get("/auth/v1/user")).status));
if (process.env.EXPECT_STAGE === "beta") {
  const guard = await get("/rest/v1/rpc/registration_guard_active");
  assert.equal(guard.status, 200);
  assert.equal(await guard.json(), true, "Missing database signup guard");
  console.log("PASS database registration guard active");
}
for (const table of [
  "articles",
  "ipos",
  "market_quotes",
  "calendar_events",
  "filings",
  "ipo_subscriptions",
  "site_settings",
]) {
  const res = await get(
    "/rest/v1/" +
      table +
      "?select=" +
      (table === "site_settings"
        ? "key"
        : "*,source:sources!inner(id,name,homepage_url,reliability)") +
      "&limit=3",
  );
  assert.equal(res.status, 200, table + " HTTP " + res.status);
  const rows = await res.json();
  if (table === "site_settings")
    assert.ok(rows.every((x) => ["contact", "plans"].includes(x.key)));
  if (table === "articles")
    assert.ok(rows.every((x) => x.status === "published"));
  if (table === "ipo_subscriptions") assert.equal(rows.length, 0);
}
for (const table of [
  "user_roles",
  "profiles",
  "ai_usage",
  "feed_jobs",
  "audit_logs",
  "ingestion_runs",
  "cost_entries",
  "article_revisions",
  "india_source_leads",
]) {
  const res = await get("/rest/v1/" + table + "?select=*&limit=1");
  assert.ok([401, 403].includes(res.status), table + " HTTP " + res.status);
}
console.log("PASS hosted Auth settings, anonymous denial and Data API grants");
