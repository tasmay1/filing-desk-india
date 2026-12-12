import type { Desk } from "@filing-desk/shared";
export type PreferencesData = {
  categories?: string[];
  breaking?: boolean;
  ipos?: boolean;
  disclosures?: boolean;
  briefing?: boolean;
  newsletter?: boolean;
};
export function buildBriefing(
  data: Desk,
  preferences: PreferencesData,
  companies: string[],
  issues: string[],
  today: string,
) {
  const indiaDay = (value: string) =>
    new Date(Date.parse(value) + 19800000).toISOString().slice(0, 10);
  if (data.state !== "available") return [];
  const headlines = data.news
    .filter(
      (a) =>
        a.status === "published" &&
        indiaDay(a.published_at) === today &&
        !a.is_sponsored &&
        ((a.is_breaking && preferences.breaking) ||
          (preferences.briefing &&
            (!preferences.categories?.length ||
              preferences.categories.includes(a.category)))),
    )
    .map((a) => ({
      title: a.headline,
      href: "/news/" + a.slug,
      kind: a.is_breaking ? "Breaking" : "News",
    }));
  const filings = preferences.disclosures
    ? data.filings
        .filter(
          (f) =>
            f.symbol &&
            companies.includes(f.symbol) &&
            indiaDay(f.announced_at) === today,
        )
        .map((f) => ({
          title: f.company_name + " · " + f.title,
          href: "/filings/" + f.id,
          kind: "Filing",
        }))
    : [];
  const events = data.events
    .filter(
      (e) =>
        indiaDay(e.starts_at) === today &&
        (e.category === "ipo"
          ? preferences.ipos && issues.some((id) => e.id.startsWith(id + "-"))
          : preferences.briefing),
    )
    .map((e) => ({
      title: e.title,
      href: "/calendar?date=" + today + "&event=" + encodeURIComponent(e.id),
      kind: e.category === "ipo" ? "IPO" : "Calendar",
    }));
  return [...filings, ...events, ...headlines].slice(0, 30);
}
