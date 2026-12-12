"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CalendarEvent } from "@filing-desk/shared";
import { istDate, istTime, label, safeUrl } from "@/lib/format";
import { calendarFile, eventTimes } from "@/lib/calendar";
type View = "Month" | "Week" | "Day";
const add = (d: Date, n: number) =>
  new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n));
const week = (d: Date) => add(d, -((d.getUTCDay() + 6) % 7));
const key = (d: Date) => d.toISOString().slice(0, 10);
const format = (d: Date, month = false) =>
  new Intl.DateTimeFormat("en-IN", {
    ...(month ? {} : { day: "numeric" as const }),
    month: month ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
export function Calendar({
  events,
  today,
  initialDate,
  initialEvent,
  demo,
}: {
  events: CalendarEvent[];
  today: string;
  initialDate?: string;
  initialEvent?: string;
  demo: boolean;
}) {
  const [date, setDate] = useState(
      initialDate ?? (demo && events[0] ? istDate(events[0].starts_at) : today),
    ),
    [view, setView] = useState<View>(initialDate ? "Day" : "Month"),
    [category, setCategory] = useState(""),
    [region, setRegion] = useState(""),
    [importance, setImportance] = useState(""),
    [selected, setSelected] = useState(initialEvent ?? ""),
    [filter, setFilter] = useState("");
  const anchor = new Date(date + "T00:00:00Z");
  const first =
    view === "Month"
      ? week(
          new Date(Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth(), 1)),
        )
      : view === "Week"
        ? week(anchor)
        : anchor;
  const last =
    view === "Month"
      ? add(
          week(
            new Date(
              Date.UTC(anchor.getUTCFullYear(), anchor.getUTCMonth() + 1, 0),
            ),
          ),
          6,
        )
      : view === "Week"
        ? add(first, 6)
        : first;
  const days: Date[] = [];
  for (let d = first; d <= last; d = add(d, 1)) days.push(d);
  const dates = new Set(days.map(key));
  const visible = events.filter(
    (e) =>
      dates.has(istDate(e.starts_at)) &&
      (!filter ||
        e.title.toLowerCase().includes(filter.trim().toLowerCase())) &&
      (!category || e.category === category) &&
      (!region || e.region === region) &&
      (!importance || e.importance === importance),
  );
  const selection = visible.find((e) => e.id === selected);
  const reminder =
    selection && demo
      ? { ...selection, title: "[DEMO] " + selection.title }
      : selection;
  function move(direction: number) {
    setDate(
      key(
        view === "Month"
          ? new Date(
              Date.UTC(
                anchor.getUTCFullYear(),
                anchor.getUTCMonth() + direction,
                1,
              ),
            )
          : add(anchor, direction * (view === "Week" ? 7 : 1)),
      ),
    );
    setSelected("");
  }
  function download() {
    if (!reminder) return;
    const url = URL.createObjectURL(
      new Blob([calendarFile(reminder)], {
        type: "text/calendar;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "filing-desk-event.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const times = selection ? eventTimes(selection) : null;
  const google =
    reminder && times
      ? "https://calendar.google.com/calendar/render?" +
        new URLSearchParams({
          action: "TEMPLATE",
          text: reminder.title,
          dates: times.start + "/" + times.end,
          ctz: "Asia/Kolkata",
        })
      : "";
  return (
    <section className="panel calendar-shell">
      <div className="calendar-bar">
        <div className="calendar-nav">
          <button
            className="pill"
            aria-label={"Previous " + view.toLowerCase()}
            onClick={() => move(-1)}
          >
            <ChevronLeft size={17} />
          </button>
          <h2 aria-live="polite">
            {view === "Month"
              ? format(anchor, true)
              : view === "Day"
                ? format(anchor)
                : format(first) + " – " + format(last)}
          </h2>
          <button
            className="pill"
            aria-label={"Next " + view.toLowerCase()}
            onClick={() => move(1)}
          >
            <ChevronRight size={17} />
          </button>
          <button
            className="pill"
            onClick={() => {
              setDate(today);
              setSelected("");
            }}
          >
            Today
          </button>
        </div>
        <div className="pills" role="group" aria-label="Calendar view">
          {(["Month", "Week", "Day"] as const).map((v) => (
            <button
              className="pill"
              aria-pressed={view === v}
              key={v}
              onClick={() => setView(v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="controls">
        <input
          type="search"
          className="control"
          value={filter}
          placeholder="Search events in view"
          aria-label="Search events in view"
          onChange={(e) => setFilter(e.target.value)}
        />
        <select
          className="control"
          aria-label="Event category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">All event types</option>
          {[...new Set(events.map((e) => e.category))].sort().map((c) => (
            <option value={c} key={c}>
              {label(c)}
            </option>
          ))}
        </select>
        <input
          type="date"
          className="control"
          value={date}
          aria-label="Jump to date"
          onChange={(e) => {
            if (e.target.value) {
              setDate(e.target.value);
              setSelected("");
              setView("Day");
            }
          }}
        />
        <select
          className="control"
          aria-label="Region"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
        >
          <option value="">All regions</option>
          <option value="india">India</option>
          <option value="international">International</option>
        </select>
        <select
          className="control"
          aria-label="Importance"
          value={importance}
          onChange={(e) => setImportance(e.target.value)}
        >
          <option value="">All importance</option>
          {["high", "medium", "low"].map((v) => (
            <option key={v} value={v}>
              {label(v)}
            </option>
          ))}
        </select>
      </div>
      {view !== "Day" && (
        <div className="calendar-week" aria-hidden="true">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
      )}
      <div className={view === "Day" ? "daily-agenda" : "calendar-grid"}>
        {days.map((d) => (
          <div
            className="calendar-day"
            key={key(d)}
            data-today={key(d) === today}
            data-outside={
              view === "Month" && d.getUTCMonth() !== anchor.getUTCMonth()
            }
          >
            <time dateTime={key(d)} aria-label={format(d)}>
              <span>{d.getUTCDate()}</span>
              <span className="day-full">{format(d)}</span>
            </time>
            {visible
              .filter((e) => istDate(e.starts_at) === key(d))
              .map((e) => (
                <button
                  className="calendar-event"
                  key={e.id}
                  data-importance={e.importance}
                  aria-pressed={e.id === selected}
                  onClick={() => {
                    const next = e.id === selected ? "" : e.id;
                    setSelected(next);
                    if (next)
                      requestAnimationFrame(() =>
                        document
                          .getElementById("event-details")
                          ?.scrollIntoView({ block: "nearest" }),
                      );
                  }}
                >
                  <span aria-hidden="true">
                    {e.all_day ? "Date only" : istTime(e.starts_at)}
                  </span>{" "}
                  {e.title}
                </button>
              ))}
          </div>
        ))}
      </div>
      {selection && (
        <article className="pad" id="event-details" aria-live="polite">
          <span className="tag" data-kind={selection.importance}>
            {label(selection.importance)} importance
          </span>
          <h3>{selection.title}</h3>
          <p>
            {istDate(selection.starts_at)} ·{" "}
            {selection.all_day
              ? "Date only"
              : istTime(selection.starts_at) + " IST"}
            · {label(selection.region)}
          </p>
          {selection.source && (
            <p className="note">
              {selection.source.name} · Verified{" "}
              {istDate(selection.verified_at)} ·{" "}
              {istTime(selection.verified_at)} IST
            </p>
          )}
          {!selection.all_day && (
            <p>
              Previous {selection.previous_value ?? "—"} · Consensus{" "}
              {selection.consensus_value ?? "—"} · Actual{" "}
              {selection.actual_value ?? "—"}
            </p>
          )}
          <div className="actions">
            <button onClick={download}>Download reminder (.ics)</button>
            <a href={google} target="_blank" rel="noopener noreferrer">
              Add to Google Calendar
            </a>
            {safeUrl(selection.source_url) && (
              <a
                href={safeUrl(selection.source_url)!}
                target="_blank"
                rel="noopener noreferrer"
              >
                Official source ↗
              </a>
            )}
          </div>
          <p className="note">
            {selection.all_day
              ? "Date-only reminder for the preceding day. Check the original source for timings and revisions."
              : "Import the calendar file for a 30-minute reminder. Events without an end time use a one-hour duration."}
          </p>
        </article>
      )}
      {!visible.length && (
        <div className="empty compact">No matching events in this period.</div>
      )}
      <div className="calendar-footer">
        <p aria-live="polite">
          {visible.length} {visible.length === 1 ? "event" : "events"} shown
        </p>
        <p>IST (UTC+05:30)</p>
      </div>
    </section>
  );
}
