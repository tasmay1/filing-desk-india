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
    !!siteOrigin() &&
    !!supabaseConfig()
  );
}
