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
}: {
  events: CalendarEvent[];
  today: string;
  initialDate?: string;
}) {
  const [date, setDate] = useState(
      initialDate ?? (events[0] ? istDate(events[0].starts_at) : today),
    ),
    [view, setView] = useState<View>(initialDate ? "Day" : "Month"),
    [region, setRegion] = useState(""),
    [importance, setImportance] = useState(""),
    [selected, setSelected] = useState("");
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
      (!region || e.region === region) &&
      (!importance || e.importance === importance),
  );
  const selection = visible.find((e) => e.id === selected);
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
    if (!selection) return;
    const url = URL.createObjectURL(
      new Blob([calendarFile(selection)], {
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
    selection && times
      ? "https://calendar.google.com/calendar/render?" +
        new URLSearchParams({
          action: "TEMPLATE",
          text: selection.title,
          dates: times.start + "/" + times.end,
          ctz: "Asia/Kolkata",
        })
      : "";
  return (
    <section className="panel">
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
      <div className={view === "Day" ? "" : "calendar-grid"}>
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
              {d.getUTCDate()}
            </time>
            {visible
              .filter((e) => istDate(e.starts_at) === key(d))
              .map((e) => (
                <button
                  className="calendar-event"
                  key={e.id}
                  data-importance={e.importance}
                  aria-pressed={e.id === selected}
                  onClick={() => setSelected(e.id === selected ? "" : e.id)}
                >
                  {e.title}
                </button>
              ))}
          </div>
        ))}
      </div>
      {selection && (
        <article className="pad" aria-live="polite">
          <h3>{selection.title}</h3>
          <p>
            {istDate(selection.starts_at)} · {istTime(selection.starts_at)} IST
            · {label(selection.region)}
          </p>
          <p>
            Previous {selection.previous_value ?? "—"} · Consensus{" "}
            {selection.consensus_value ?? "—"} · Actual{" "}
            {selection.actual_value ?? "—"}
          </p>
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
            Import the calendar file to enable its 30-minute reminder. Events
            without an end time use a one-hour duration.
          </p>
        </article>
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
