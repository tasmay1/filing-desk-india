import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfig } from "./lib/config";
export async function proxy(request: NextRequest) {
  const config = supabaseConfig();
  if (!config) return NextResponse.next();
  let response = NextResponse.next({ request });
  const client = createServerClient(config.url, config.key, {
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values) {
        for (const c of values) request.cookies.set(c.name, c.value);
        const previous = response.cookies.getAll();
        response = NextResponse.next({ request });
        for (const c of previous) response.cookies.set(c);
        for (const c of values)
          response.cookies.set(c.name, c.value, c.options);
        response.headers.set("Cache-Control", "private, no-store");
      },
    },
  });
  try {
    await client.auth.getClaims();
  } catch {
    /* Protected pages verify the user independently. */
  }
  return response;
}
export const config = {
  matcher: [
    "/profile/:path*",
    "/account/:path*",
    "/admin/:path*",
    "/watchlist/:path*",
    "/news/:path*",
  ],
};
