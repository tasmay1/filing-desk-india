import type { MetadataRoute } from "next";
import { canIndex, siteOrigin } from "@/lib/config";
export const dynamic = "force-dynamic";
export default function robots(): MetadataRoute.Robots {
  if (!canIndex()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/account",
        "/profile",
        "/watchlist",
        "/my-desk",
        "/portfolio",
        "/updates",
        "/auth",
        "/api",
        "/download",
      ],
    },
    sitemap: [siteOrigin() + "/sitemap.xml", siteOrigin() + "/news-sitemap.xml"],
  };
}
