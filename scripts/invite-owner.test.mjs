import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { invite } from "./invite-owner.mjs";
const email = "test@example.invalid";
const env = {
  DEPLOYMENT_STAGE: "beta",
  NEXT_PUBLIC_SITE_URL: "https://web-staging-0695b24d.up.railway.app",
  NEXT_PUBLIC_SUPABASE_URL: "https://abqnflbykuoytalagqcu.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "public",
  SUPABASE_SERVICE_ROLE_KEY: "unit",
  OWNER_INVITE_EMAIL: email,
  OWNER_INVITE_DIGEST: createHash("sha256").update(email).digest("hex"),
  RELEASE_REVISION: "a".repeat(40),
  OWNER_INVITE_REVISION: "a".repeat(40),
};
test("Explicit invite is tied to one beta recipient and revision, with no role grant or repeated invitations", async () => {
  let sent = 0,
    guard = false;
  const factory = (_url, key) => ({
    rpc: async () => ({ data: guard && key === "public" }),
    auth: {
      admin: {
        listUsers: async () => ({ data: { users: Array(sent).fill({}) } }),
        inviteUserByEmail: async (to, { redirectTo }) => {
          assert.equal(to, email);
          assert.equal(redirectTo, env.NEXT_PUBLIC_SITE_URL + "/auth/callback");
          assert.equal(key, "unit");
          sent++;
          return { data: { user: { invited_at: "yes" } } };
        },
      },
    },
  });
  for (const change of [
    { DEPLOYMENT_STAGE: "production" },
    { OWNER_INVITE_EMAIL: "other@example.invalid" },
    { RELEASE_REVISION: "b".repeat(40) },
    { REGISTRATION_ENABLED: "true" },
  ])
    assert.equal(await invite({ ...env, ...change }, factory), "unconfigured");
  assert.equal(await invite(env, factory), "guard_required");
  guard = true;
  assert.equal(await invite(env, factory), "invitation_accepted_by_provider");
  assert.equal(await invite(env, factory), "existing_user");
  assert.equal(sent, 1);
});
