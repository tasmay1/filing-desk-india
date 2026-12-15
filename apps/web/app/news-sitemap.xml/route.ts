import { canIndex, siteOrigin } from "@/lib/config";
import { newsSitemapXml } from "@/lib/news-sitemap";
import { publicDesk } from "@/lib/data";
export const dynamic = "force-dynamic";
// Google News sitemap: articles published in the last 48 hours.
// Empty until the site is approved for indexing, like /sitemap.xml.
export async function GET() {
  const origin = siteOrigin();
  const ready = canIndex() && !!origin && origin.startsWith("https://");
  const news = ready ? (await publicDesk()).news : [];
  return new Response(newsSitemapXml(news, ready ? origin! : "", new Date()), {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
