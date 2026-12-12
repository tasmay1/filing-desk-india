export const boardFeed =
  "https://www.federalreserve.gov/feeds/press_monetary.xml";
export function boardMetadata(items: Record<string, unknown>[]) {
  const records = new Map<string, Record<string, unknown>>();
  for (const item of items) {
    const { source_url, source_published_at, dedupe_key, slug, headline } =
      item;
    if (
      typeof source_url !== "string" ||
      !/^https:\/\/www\.federalreserve\.gov\/newsevents\/pressreleases\/monetary\d{8}[a-z]\.htm$/.test(
        source_url,
      ) ||
      !headline ||
      !source_published_at ||
      !dedupe_key ||
      !slug
    )
      throw Error("UNEXPECTED_BOARD_RELEASE");
    records.set(source_url, {
      source_url,
      source_published_at,
      dedupe_key,
      slug,
      category: "economy",
      headline,
      summary: headline,
    });
  }
  if (!records.size) throw Error("EMPTY_FEED");
  return [...records.values()];
}
