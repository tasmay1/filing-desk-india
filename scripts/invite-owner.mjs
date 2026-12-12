// Explicit, single-use operator command. Never run from a request or on normal startup.
// A successful invitation creates an unprivileged account. MFA and manual role grant remain separate.
import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
export async function invite(env, clientFactory = createClient) {
  const owner = env.OWNER_INVITE_EMAIL?.trim().toLowerCase();
  const origin = env.NEXT_PUBLIC_SITE_URL;
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  if (
    env.DEPLOYMENT_STAGE !== "beta" ||
    env.REGISTRATION_ENABLED === "true" ||
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(owner ?? "") ||
    env.OWNER_INVITE_DIGEST !==
      createHash("sha256").update(owner).digest("hex") ||
    env.OWNER_INVITE_REVISION !== env.RELEASE_REVISION ||
    !/^[a-f0-9]{40}$/.test(env.RELEASE_REVISION ?? "") ||
    origin !== "https://web-staging-0695b24d.up.railway.app" ||
    url !== "https://abqnflbykuoytalagqcu.supabase.co" ||
    !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    !env.SUPABASE_SERVICE_ROLE_KEY
  )
    return "unconfigured";
  const options = {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
    global: {
      fetch: (url, init) =>
        fetch(url, {
          ...init,
          redirect: "error",
          signal: AbortSignal.timeout(12000),
        }),
    },
  };
  const db = clientFactory(url, env.SUPABASE_SERVICE_ROLE_KEY, options);
  const guard = await clientFactory(
    url,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    options,
  ).rpc("registration_guard_active");
  if (guard.error || guard.data !== true) return "guard_required";
  const { data, error } = await db.auth.admin.listUsers({
    page: 1,
    perPage: 1,
  });
  if (error || !Array.isArray(data?.users)) return "auth_unavailable";
  if (data.users.length) return "existing_user";
  const result = await db.auth.admin.inviteUserByEmail(owner, {
    redirectTo: origin + "/auth/callback",
  });
  if (result.error) {
    const code = result.error.code;
    return (
      "rejected_" +
      (typeof code === "string" && /^[a-z_]{1,48}$/.test(code)
        ? code
        : "provider")
    );
  }
  return result.data.user?.invited_at
    ? "invitation_accepted_by_provider"
    : "verify_in_dashboard";
}
if (import.meta.main)
  console.log(
    "Owner invitation status",
    await invite(process.env).catch(() => "request_failed"),
  );
