export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim(),
    key =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return null;
  try {
    const endpoint = new URL(url);
    if (
      endpoint.username ||
      endpoint.password ||
      !(
        endpoint.protocol === "https:" ||
        (endpoint.protocol === "http:" &&
          ["localhost", "127.0.0.1", "supabase"].includes(endpoint.hostname))
      )
    )
      return null;
    let valid = /^sb_publishable_[\w-]+$/.test(key);
    if (!valid) {
      const parts = key.split(".");
      valid =
        parts.length === 3 &&
        JSON.parse(Buffer.from(parts[1], "base64url").toString()).role ===
          "anon";
    }
    return valid ? { url: endpoint.origin, key } : null;
  } catch {
    return null;
  }
}
export function siteOrigin() {
  try {
    const u = new URL(
      process.env.NEXT_PUBLIC_SITE_URL ??
        (process.env.NODE_ENV === "development" ? "http://localhost:3000" : ""),
    );
    if (u.username || u.password) return null;
    if (
      u.protocol === "https:" ||
      (process.env.NODE_ENV === "development" &&
        u.protocol === "http:" &&
        ["localhost", "127.0.0.1"].includes(u.hostname))
    )
      return u.origin;
  } catch {}
  return null;
}

export function canIndex() {
  return (
    process.env.NODE_ENV === "production" &&
    process.env.DEPLOYMENT_STAGE === "production" &&
    process.env.RELEASE_APPROVED === "true" &&
    process.env.SECURITY_REVIEWED === "true" &&
    process.env.CONTENT_APPROVED === "true" &&
    process.env.POLICIES_APPROVED === "true" &&
    !!process.env.TURNSTILE_SITE_KEY &&
    !!siteOrigin() &&
    !!supabaseConfig()
  );
}

export function isBeta() {
  return process.env.DEPLOYMENT_STAGE === "beta";
}

export function registrationOpen() {
  const stage = process.env.DEPLOYMENT_STAGE;
  if (stage === "beta") return false;
  if ((!stage || stage === "local") && process.env.NODE_ENV === "development")
    return true;
  return (
    (stage === "staging" || canIndex()) &&
    process.env.REGISTRATION_ENABLED === "true"
  );
}

// Only explicit hosting modes can serve visitors. Indexing is a separate decision.
export function deploymentReady() {
  const stage = process.env.DEPLOYMENT_STAGE;
  if (!stage) return process.env.NODE_ENV !== "production";
  if (stage === "local") return !process.env.RAILWAY_ENVIRONMENT_ID;
  if (stage === "production") return canIndex();
  if (!siteOrigin() || !supabaseConfig()) return false;
  if (stage === "staging")
    return (process.env.STAGING_PASSWORD?.trim().length ?? 0) >= 24;
  return (
    isBeta() &&
    process.env.RELEASE_APPROVED === "false" &&
    !!process.env.TURNSTILE_SITE_KEY?.trim() &&
    (process.env.CRON_SECRET?.trim().length ?? 0) >= 32 &&
    process.env.REGISTRATION_ENABLED !== "true" &&
    process.env.AUTH_GOOGLE_ENABLED !== "true" &&
    process.env.FILING_DESK_DEMO !== "true" &&
    process.env.COLLECTION_ENABLED !== "true" &&
    // AI in beta serves MFA administrators only (extraction assistant) and
    // must use a confirmed free project. Scheduled summaries stay off in beta.
    (process.env.AI_ENABLED !== "true" ||
      process.env.GEMINI_FREE_PROJECT_CONFIRMED === "true") &&
    process.env.IPO_SUBSCRIPTIONS_ENABLED !== "true" &&
    process.env.RAZORPAY_TEST_ENABLED !== "true" &&
    !process.env.SOURCE_ARCHIVE_PATH
  );
}
