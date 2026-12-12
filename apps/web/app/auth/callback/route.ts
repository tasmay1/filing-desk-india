import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { authClient } from "@/lib/auth";
import { siteOrigin } from "@/lib/config";
export async function GET(request: Request) {
  const incoming = new URL(request.url),
    origin = siteOrigin();
  if (!origin)
    return new Response("Application origin is not configured.", {
      status: 503,
    });
  const client = await authClient();
  if (!client)
    return NextResponse.redirect(new URL("/profile?auth=unavailable", origin));
  const code = incoming.searchParams.get("code"),
    hash = incoming.searchParams.get("token_hash"),
    type = incoming.searchParams.get("type");
  let success = false;
  const recovery = type === "recovery";
  if (code) {
    const { error } = await client.auth.exchangeCodeForSession(code);
    success = !error;
  } else if (
    hash &&
    type &&
    [
      "signup",
      "email",
      "recovery",
      "invite",
      "magiclink",
      "email_change",
    ].includes(type)
  ) {
    const { error } = await client.auth.verifyOtp({
      token_hash: hash,
      type: type as EmailOtpType,
    });
    success = !error;
  }
  return NextResponse.redirect(
    new URL(
      "/profile?auth=" +
        (success ? (recovery ? "recovery" : "confirmed") : "failed"),
      origin,
    ),
  );
}
