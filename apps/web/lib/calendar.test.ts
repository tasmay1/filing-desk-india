import { test } from "node:test";
import { strict as assert } from "node:assert";
import { eventTimes, calendarFile } from "./calendar.ts";
test("calendar exports UTC event times, escaped titles and a reminder", () => {
  const event = {
    id: "event",
    title: "Release, India\nUpdate",
    starts_at: "2026-12-14T17:30:00+05:30",
    ends_at: null,
  };
  assert.equal(eventTimes(event).start, "20261214T120000Z");
  const file = calendarFile(event);
  assert.ok(file.includes("SUMMARY:Release\\, India\\nUpdate"));
  assert.ok(file.includes("TRIGGER:-PT30M"));
  assert.ok(file.endsWith("END:VCALENDAR\r\n"));
});
