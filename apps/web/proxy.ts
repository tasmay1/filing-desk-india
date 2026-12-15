import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual, randomBytes } from "node:crypto";
import { supabaseConfig, canIndex, deploymentReady } from "./lib/config";
import { sandbox } from "./lib/payments";
import { freeBrandedEmbedsEnabled } from "./lib/widgets";
import { isIP } from "node:net";
const buckets = new Map<string, { count: number; end: number }>();
function limited(request: NextRequest, path: string) {
  const auth =
    path.startsWith("/auth/") ||
    (request.method === "POST" && !path.startsWith("/api/"));
  const api = path.startsWith("/api/");
  if (!auth && !api) return false;
  const ip =
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "";
  const id =
    (auth ? "auth:" : "api:") +
    (process.env.TRUST_PROXY_IP === "true" && isIP(ip) ? ip : "shared");
  const now = Date.now();
  if (buckets.size >= 10000) {
    for (const [k, v] of buckets) if (v.end <= now) buckets.delete(k);
  }
  if (buckets.size >= 10000 && !buckets.has(id)) return true;
  let v = buckets.get(id);
  if (!v || now >= v.end) {
    v = { count: 0, end: now + 60000 };
    buckets.set(id, v);
  }
  return ++v.count > (auth ? 20 : 90);
}
function stageAccess(req: NextRequest) {
  const password = process.env.STAGING_PASSWORD;
  if (!password || password.length < 24) return false;
  const expected = Buffer.from(
    "Basic " + Buffer.from("review:" + password).toString("base64"),
  );
  const provided = Buffer.from(req.headers.get("authorization") || "");
  return (
    provided.length === expected.length && timingSafeEqual(provided, expected)
  );
}
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const prod = process.env.NODE_ENV === "production";
  const staging = process.env.DEPLOYMENT_STAGE === "staging";
  const health = path === "/api/health";
  const privatePage =
    /^\/(admin|account|auth|profile|watchlist|my-desk|portfolio|updates|api|download)(\/|$)/.test(path);
  const restricted = {
    "Cache-Control": "private, no-store",
    "X-Robots-Tag": "noindex, nofollow",
  };
  if (!health && limited(request, path))
    return new NextResponse("Too many requests", {
      status: 429,
      headers: { ...restricted, "Retry-After": "60" },
    });
  if (
    staging &&
    !health &&
    !["/api/jobs/collect", "/api/jobs/ipo-markets", "/api/payments/webhook", "/robots.txt"].includes(
      path,
    ) &&
    !stageAccess(request)
  )
    return new NextResponse("Private staging", {
      status: 401,
      headers: { ...restricted, "WWW-Authenticate": 'Basic realm="Staging"' },
    });
  if (!health && !deploymentReady())
    return new NextResponse("Release pending", {
      status: 503,
      headers: restricted,
    });
  const nonce = randomBytes(18).toString("base64");
  const widgetFrames =
    ((staging && process.env.TRADINGVIEW_APPROVED === "true") ||
      freeBrandedEmbedsEnabled(process.env.DEPLOYMENT_STAGE, process.env.TRADINGVIEW_FREE_EMBEDS))
      ? " https://www.tradingview-widget.com https://www.tradingview.com"
      : "";
  const checkout = path === "/admin/billing" && sandbox() ? " https://api.razorpay.com https://checkout.razorpay.com" : "";
  // Google AdSense: the loader is nonce-allowed (strict-dynamic covers what it loads);
  // ad creatives need image, connection and frame hosts.
  const adImages = " https://pagead2.googlesyndication.com https://tpc.googlesyndication.com https://*.g.doubleclick.net https://www.google.com https://*.gstatic.com https://*.googleusercontent.com";
  const adConnect = " https://pagead2.googlesyndication.com https://*.google.com https://*.doubleclick.net https://*.adtrafficquality.google";
  const adFrames = " https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://www.google.com https://*.adtrafficquality.google";
  const policy =
    "default-src 'self'; script-src 'self' 'nonce-" +
    nonce +
    "' 'strict-dynamic' https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:" + adImages + "; font-src 'self'; connect-src 'self' https://challenges.cloudflare.com" + adConnect + checkout + "; frame-src https://challenges.cloudflare.com" + adFrames + checkout +
    widgetFrames +
    "; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
  const config = supabaseConfig();
  const headers = new Headers(request.headers);
  headers.delete("x-nonce");
  headers.delete("content-security-policy");
  if (staging && headers.get("authorization")?.startsWith("Basic "))
    headers.delete("authorization");
  if (prod) {
    headers.set("x-nonce", nonce);
    headers.set("Content-Security-Policy", policy);
  }
  const responseCookies: {
    name: string;
    value: string;
    options: import("@supabase/ssr").CookieOptions;
  }[] = [];
  if (config && /^\/(account|profile|admin|watchlist|my-desk|news)(\/|$)/.test(path)) {
    const client = createServerClient(config.url, config.key, {
      global: {
        fetch: (url, opts) =>
          fetch(url, {
            ...opts,
            cache: "no-store",
            signal: AbortSignal.timeout(7500),
          }),
      },
      cookieOptions: { httpOnly: true, sameSite: "lax", secure: prod },
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(values) {
          for (const c of values) {
            request.cookies.set(c.name, c.value);
            responseCookies.push(c);
          }
          headers.set("cookie", request.cookies.toString());
        },
      },
    });
    try {
      await client.auth.getClaims();
    } catch {
      /* Each protected page verifies the user again. */
    }
  }
  const response = NextResponse.next({ request: { headers } });
  for (const c of responseCookies)
    response.cookies.set(c.name, c.value, c.options);
  if (prod) response.headers.set("Content-Security-Policy", policy);
  if (path === "/sw.js") {
    response.headers.set(
      "Content-Security-Policy",
      "default-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'",
    );
    response.headers.set(
      "Cache-Control",
      "no-cache, no-store, must-revalidate",
    );
    response.headers.set("Service-Worker-Allowed", "/");
  }
  if (privatePage || !canIndex())
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  if (
    responseCookies.length ||
    staging ||
    (privatePage && !path.startsWith("/api/"))
  )
    response.headers.set("Cache-Control", "private, no-store");
  if (path.startsWith("/auth/"))
    response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
export const config = {
  matcher: ["/((?!_next/static|_next/image|images/|favicon.ico|icon.svg).*)"],
};
