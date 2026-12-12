"use server";
import { redirect } from "next/navigation";
import { authClient } from "@/lib/auth";
import { siteOrigin } from "@/lib/config";
export type FormState = { ok: boolean; message: string };
export async function authenticate(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim(),
    password = String(form.get("password") ?? ""),
    mode = String(form.get("mode"));
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254 ||
    password.length < 8 ||
    password.length > 128
  )
    return {
      ok: false,
      message: "Enter a valid email and an 8–128 character password.",
    };
  const client = await authClient();
  if (!client) return { ok: false, message: "Account access is unavailable." };
  try {
    if (mode === "signup") {
      const origin = siteOrigin();
      if (!origin)
        return {
          ok: false,
          message:
            "Registration is unavailable until the application origin is configured.",
        };
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: origin + "/auth/callback" },
      });
      if (error)
        return {
          ok: false,
          message:
            error.status === 429
              ? "Too many attempts. Try again later."
              : "Registration could not be completed. Check your details and try again.",
        };
      if (!data.session)
        return {
          ok: true,
          message:
            "If this address can register, a confirmation email will arrive shortly.",
        };
    } else {
      const { error } = await client.auth.signInWithPassword({
        email,
        password,
      });
      if (error)
        return {
          ok: false,
          message:
            error.status === 429
              ? "Too many attempts. Try again later."
              : "Check your email, password and email confirmation.",
        };
    }
  } catch {
    return {
      ok: false,
      message: "The account service is temporarily unavailable.",
    };
  }
  redirect("/profile");
}
export async function googleSignIn() {
  const client = await authClient(),
    origin = siteOrigin();
  if (!client || !origin || process.env.AUTH_GOOGLE_ENABLED !== "true")
    redirect("/profile?auth=unavailable");
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: origin + "/auth/callback" },
  });
  if (error || !data.url) redirect("/profile?auth=failed");
  redirect(data.url);
}
export async function signOut() {
  const client = await authClient();
  if (client) {
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) redirect("/profile?auth=failed");
  }
  redirect("/profile");
}
