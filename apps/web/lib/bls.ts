export const blsFeed = "https://www.bls.gov/schedule/news_release/bls.ics";
const series = new Map([
  ["Employment Situation", "employment"],
  ["Job Openings and Labor Turnover Survey", "job_openings"],
  ["Metropolitan Area Employment and Unemployment (Monthly)", "employment"],
  ["State Employment and Unemployment (Monthly)", "employment"],
  ["Consumer Price Index", "us_cpi"],
  ["Producer Price Index", "us_ppi"],
  ["Employment Cost Index", "labour_costs"],
  ["Employer Costs for Employee Compensation", "labour_costs"],
  ["U.S. Import and Export Price Indexes", "trade_prices"],
  ["Real Earnings", "earnings"],
  ["Census of Fatal Occupational Injuries", "workplace"],
  ["Work Experience of the Population (Annual)", "workforce"],
  ["Productivity and Costs", "productivity"],
]);
const local = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
// Accept only documented Eastern wall times with an unambiguous instant.
function eastern(day: string, hm: string) {
  const instants = [4, 5]
    .map((hours) => new Date(day + "T" + hm + ":00-0" + hours + ":00"))
    .filter(
      (time) =>
        Number.isFinite(time.getTime()) &&
        local.format(time) === day.split("-").reverse().join("/") + ", " + hm,
    );
  if (instants.length !== 1) throw Error("INVALID_EASTERN_TIME");
  return instants[0];
}
export function blsCalendar(body: string, now = Date.now()) {
  if (
    Buffer.byteLength(body) > 2_000_000 ||
    !body.startsWith("BEGIN:VCALENDAR") ||
    !body.trim().endsWith("END:VCALENDAR")
  )
    throw Error("INVALID_SCHEDULE");
  const records = new Map<string, Record<string, string>>();
  const parts = body.replaceAll("\r", "").split("BEGIN:VEVENT\n");
  if (parts.length < 2 || parts.length > 2001) throw Error("INVALID_SCHEDULE");
  for (const part of parts.slice(1)) {
    const end = part.indexOf("\nEND:VEVENT");
    if (end < 0) throw Error("INVALID_SCHEDULE");
    const block = part.slice(0, end);
    const title = /^SUMMARY:(.+)$/m.exec(block)?.[1];
    const category = title && series.get(title);
    if (
      !category ||
      !title ||
      !/^CLASS:PUBLIC$/m.test(block) ||
      /^STATUS:CANCELLED$/m.test(block)
    )
      continue;
    const stamp =
      /^DTSTART;TZID=US-Eastern:(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)00$/m.exec(
        block,
      );
    if (!stamp) throw Error("INVALID_EASTERN_TIME");
    const day = stamp.slice(1, 4).join("-");
    const date = eastern(day, stamp[4] + ":" + stamp[5]);
    if (+date < now || +date > now + 120 * 86400000) continue;
    const source_event_key = category + "-" + day;
    const record = {
      source_event_key,
      title: "US " + title,
      starts_at: date.toISOString(),
      category,
      region: "international",
      importance: "medium",
      source_url: blsFeed,
    };
    const old = records.get(source_event_key);
    if (
      old &&
      (old.starts_at !== record.starts_at || old.title !== record.title)
    )
      throw Error("AMBIGUOUS_SCHEDULE");
    records.set(source_event_key, record);
  }
  if (!records.size) throw Error("NO_FUTURE_RELEASES");
  return [...records.values()];
}
