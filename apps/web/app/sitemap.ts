import { companies, companyPath } from "@/lib/companies";
import type { MetadataRoute } from "next";
import { publicDesk } from "@/lib/data";
import { canIndex, siteOrigin } from "@/lib/config";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = siteOrigin();
  if (!canIndex() || !origin || !origin.startsWith("https://")) return [];
  const data = await publicDesk();
  return [
    ...[
      "/",
      "/news",
      "/ipos",
      "/filings",
      "/calendar",
      "/markets",
      "/calculators",
      "/valuation-lab",
      "/dictionary",
      "/companies",
      "/morning-desk",
      "/research",
      "/android",
      "/premium",
    ].map((p) => ({ url: new URL(p, origin).href })),
    ...Array.from(companies(data).values(), (name) => ({
      url: new URL(companyPath(name), origin).href,
    })),
    ...data.news.map((a) => ({
      url: new URL("/news/" + a.slug, origin).href,
      lastModified: a.updated_at,
    })),
    ...data.filings.map((f) => ({
      url: new URL("/filings/" + f.id, origin).href,
      lastModified: f.verified_at,
    })),
    ...data.ipos.map((i) => ({
      url: new URL("/ipos/" + i.slug, origin).href,
      lastModified: i.verified_at,
    })),
  ];
}
