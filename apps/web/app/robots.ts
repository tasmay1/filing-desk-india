import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/config";
export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow:
        process.env.NODE_ENV === "development"
          ? ["/"]
          : ["/admin", "/account", "/profile", "/watchlist", "/api"],
    },
    sitemap: origin?.startsWith("https://")
      ? new URL("/sitemap.xml", origin).href
      : undefined,
  };
}
