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
          title:
            i.company_name +
            " IPO " +
            action +
            (i.schedule_tentative ||
            !confirmedStep(
              i,
              action === "listing"
                ? "Listing"
                : action === "allotment"
                  ? "Allotment"
                  : "Window",
            )
              ? " (scheduled, unconfirmed)"
              : ""),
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

// Project the latest verified schedule on every API read, without rewriting editorial evidence.
export function offerAt(i: Ipo, today: string): Ipo {
  if (
    !i.verified_at ||
    i.schedule_tentative ||
    !i.open_date ||
    !i.close_date ||
    i.close_date < i.open_date ||
    !["upcoming", "open", "closed", "allotment_awaited"].includes(i.status)
  )
    return i;
  const status =
    today < i.open_date
      ? "upcoming"
      : today <= i.close_date
        ? "open"
        : i.status === "allotment_awaited" ||
            (i.allotment_date && today >= i.allotment_date)
          ? "allotment_awaited"
          : "closed";
  return { ...i, status };
}
export function confirmedStep(i: Ipo, name: string) {
  if (name === "Verified") return !!i.verified_at;
  if (name === "Listing") return i.status === "listed";
  if (name === "Allotment")
    return ["allotted", "listing_upcoming", "listed"].includes(i.status);
  return !i.schedule_tentative;
}
