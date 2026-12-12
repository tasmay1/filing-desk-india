"use server";
import { redirect } from "next/navigation";
import { authClient } from "@/lib/auth";
import { registrationOpen, siteOrigin } from "@/lib/config";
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
    !["signin", "signup", "recover"].includes(mode) ||
    (mode !== "recover" && password.length < 8) ||
    password.length > 128
  )
    return {
      ok: false,
      message: "Enter a valid email and an 8–128 character password.",
    };
  if (mode === "signup" && !registrationOpen())
    return { ok: false, message: "Registration is closed." };
  const client = await authClient();
  if (!client) return { ok: false, message: "Account access is unavailable." };
  try {
    const captchaToken =
      String(form.get("cf-turnstile-response") ?? "") || undefined;
    if (process.env.TURNSTILE_SITE_KEY && !captchaToken)
      return { ok: false, message: "Complete the security check." };
    if (mode === "recover") {
      const origin = siteOrigin();
      if (!origin) return { ok: false, message: "Recovery unavailable." };
      await client.auth.resetPasswordForEmail(email, {
        redirectTo: origin + "/auth/callback?type=recovery",
        captchaToken,
      });
      return {
        ok: true,
        message: "If the account exists, check your email for a recovery link.",
      };
    }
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
        options: { captchaToken, emailRedirectTo: origin + "/auth/callback" },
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
        options: { captchaToken },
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
  if (!registrationOpen() || !client || !origin || process.env.AUTH_GOOGLE_ENABLED !== "true")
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

export async function changePassword(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const password = String(form.get("new_password") ?? "");
  const client = await authClient();
  if (
    !client ||
    !(await client.auth.getUser()).data.user ||
    password.length < 12 ||
    password.length > 128 ||
    password !== form.get("repeat_password")
  )
    return {
      ok: false,
      message: "Enter matching passwords with 12 to 128 characters.",
    };
  const { error } = await client.auth.updateUser({ password });
  if (error)
    return {
      ok: false,
      message: "Verify your session or request a new recovery link.",
    };
  await client.auth.signOut({ scope: "others" });
  return { ok: true, message: "Password updated." };
}

export type FactorState = { message: string; factor?: string; secret?: string };
export async function verifyFactor(
  _state: FactorState,
  form: FormData,
): Promise<FactorState> {
  const client = await authClient();
  if (!client || !(await client.auth.getUser()).data.user)
    return { message: "Sign in again." };
  const { data, error } = await client.auth.mfa.listFactors();
  if (error || !data) return { message: "Factor service unavailable." };
  if (form.get("setup") === "start" && !data.totp.length) {
    const result = await client.auth.mfa.enroll({
      factorType: "totp",
      issuer: "Filing Desk India",
    });
    if (!result.data)
      return { message: "Unable to enrol. Try signing in again." };
    return {
      factor: result.data.id,
      secret: result.data.totp.secret,
      message:
        "Enter this setup key in your authenticator app and verify the current code.",
    };
  }
  const code = String(form.get("otp") ?? "");
  const factorId = String(form.get("factor") ?? "");
  if (
    !/^\d{6}$/.test(code) ||
    !data.all.some((f) => f.id === factorId && f.factor_type === "totp")
  )
    return { message: "Select a valid factor and enter all six digits." };
  const result = await client.auth.mfa.challengeAndVerify({ factorId, code });
  if (result.error)
    return {
      message: "Code expired or invalid. Try a fresh code.",
      factor: factorId,
    };
  redirect("/profile");
}
