import type { CalendarEvent } from "@filing-desk/shared";
const compact = (s: string) =>
  new Date(s).toISOString().replace(/[-:]/g, "").replace(".000", "");
export function eventTimes(
  event: Pick<CalendarEvent, "starts_at" | "ends_at">,
) {
  return {
    start: compact(event.starts_at),
    end: compact(
      event.ends_at ??
        new Date(new Date(event.starts_at).getTime() + 3600000).toISOString(),
    ),
  };
}
export function calendarFile(
  event: Pick<CalendarEvent, "id" | "title" | "starts_at" | "ends_at">,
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
    "DTSTART:" + start,
    "DTEND:" + end,
    "SUMMARY:" + escape(event.title),
    "BEGIN:VALARM",
    "TRIGGER:-PT30M",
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
