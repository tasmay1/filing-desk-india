type Item = { slug: string; headline: string; published_at: string | null };
const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
export const NEWS_WINDOW_MS = 48 * 60 * 60 * 1000;
export function newsSitemapXml(items: Item[], origin: string, now: Date) {
  const since = now.getTime() - NEWS_WINDOW_MS;
  const rows = origin
    ? items
        .filter((a) => a.published_at && Date.parse(a.published_at) >= since && Date.parse(a.published_at) <= now.getTime())
        .slice(0, 1000)
        .map(
          (a) =>
            "<url><loc>" + escape(new URL("/news/" + a.slug, origin).href) + "</loc><news:news>" +
            "<news:publication><news:name>Filing Desk India</news:name><news:language>en</news:language></news:publication>" +
            "<news:publication_date>" + new Date(a.published_at!).toISOString() + "</news:publication_date>" +
            "<news:title>" + escape(a.headline) + "</news:title></news:news></url>",
        )
    : [];
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">' +
    rows.join("") +
    "</urlset>\n"
  );
}
