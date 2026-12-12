import type { CalendarEvent, Ipo } from "@filing-desk/shared";
const milestones = [
  ["open_date", "opens"],
  ["close_date", "closes"],
  ["allotment_date", "allotment"],
  ["listing_date", "listing"],
] as const;
export function issueDates(ipos: Ipo[]): CalendarEvent[] {
  return ipos.flatMap((i) =>
    milestones.flatMap(([field, action]) => {
      const date = i[field];
      if (!i.verified_at || !date || !/^\d{4}-\d\d-\d\d$/.test(date)) return [];
      return [
        {
          id: i.id + "-" + field,
          title: i.company_name + " IPO " + action,
          category: "ipo",
          region: "india",
          importance: "medium",
          all_day: true,
          starts_at: date + "T00:00:00+05:30",
          ends_at: date + "T23:59:59+05:30",
          previous_value: null,
          consensus_value: null,
          actual_value: null,
          source_id: i.source_id,
          source_url: i.rhp_url || i.source_url,
          verified_at: i.verified_at,
          source: i.source,
        },
      ];
    }),
  );
}
export function listingReturn(issue: number, listing: number) {
  if (![issue, listing].every((n) => Number.isFinite(n) && n > 0)) return null;
  return (listing / issue - 1) * 100;
}
