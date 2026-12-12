import type { CalendarEvent } from "@filing-desk/shared";
const compact = (s: string) =>
  new Date(s).toISOString().replace(/[-:]/g, "").replace(".000", "");
export function eventTimes(
  event: Pick<CalendarEvent, "starts_at" | "ends_at" | "all_day">,
) {
  if (event.all_day) {
    const date = new Date(Date.parse(event.starts_at) + 330 * 60000);
    const start = compact(date.toISOString()).slice(0, 8);
    date.setUTCDate(date.getUTCDate() + 1);
    return { start, end: compact(date.toISOString()).slice(0, 8) };
  }
  return {
    start: compact(event.starts_at),
    end: compact(
      event.ends_at ??
        new Date(new Date(event.starts_at).getTime() + 3600000).toISOString(),
    ),
  };
}
export function calendarFile(
  event: Pick<
    CalendarEvent,
    "id" | "title" | "starts_at" | "ends_at" | "all_day"
  >,
) {
  const { start, end } = eventTimes(event);
  const escape = (s: string) =>
    s
      .replaceAll("\\", "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replaceAll(",", "\\,")
      .replaceAll(";", "\\;");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Filing Desk India//Calendar//EN",
    "BEGIN:VEVENT",
    "UID:" + escape(event.id) + "@filingdeskindia",
    "DTSTAMP:" + compact(new Date().toISOString()),
    (event.all_day ? "DTSTART;VALUE=DATE:" : "DTSTART:") + start,
    (event.all_day ? "DTEND;VALUE=DATE:" : "DTEND:") + end,
    "SUMMARY:" + escape(event.title),
    "BEGIN:VALARM",
    event.all_day ? "TRIGGER:-PT12H" : "TRIGGER:-PT30M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Event reminder",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return (
    lines
      .map((line) => {
        const chunks: string[] = [];
        let current = "";
        for (const char of line) {
          if (new TextEncoder().encode(current + char).length > 73) {
            chunks.push(current);
            current = " " + char;
          } else current += char;
        }
        chunks.push(current);
        return chunks.join("\r\n");
      })
      .join("\r\n") + "\r\n"
  );
}
