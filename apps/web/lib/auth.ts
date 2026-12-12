import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import { supabaseConfig } from "./config";
export async function authClient() {
  const config = supabaseConfig();
  if (!config) return null;
  const store = await cookies();
  return createServerClient(config.url, config.key, {
    global: {
      fetch: (url, options) =>
        fetch(url, {
          ...options,
          cache: "no-store",
          signal: AbortSignal.timeout(10000),
        }),
    },
    cookieOptions: {
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    },
    cookies: {
      getAll: () => store.getAll(),
      setAll(values) {
        try {
          for (const c of values) store.set(c.name, c.value, c.options);
        } catch {
          /* Read-only rendering. The proxy refreshes session cookies. */
        }
      },
    },
  });
}
export const account = cache(async () => {
  const client = await authClient();
  if (!client) return { state: "unconfigured" as const };
  try {
    const {
      data: { user },
      error,
    } = await client.auth.getUser();
    if (!user)
      return {
        state:
          error &&
          error.name !== "AuthSessionMissingError" &&
          (error.status == null || error.status >= 500)
            ? ("unavailable" as const)
            : ("anonymous" as const),
      };
    const { data, error: roleError } = await client.rpc("is_admin");
    return {
      state: "authenticated" as const,
      user,
      client,
      admin: !roleError && data === true,
    };
  } catch {
    return { state: "unavailable" as const };
  }
});
