"use client";

import { useState } from "react";
import { Bell, BellRing, ChevronLeft, ChevronRight } from "lucide-react";
import type { CalendarEvent } from "@filing-desk/shared";
import { istDate, istTime, label, safeUrl, shortDate } from "@/lib/format";
import { calendarFile, eventTimes } from "@/lib/calendar";
import { StatusBadge } from "./terminal/status-badge";
import { useLocalJson, writeLocalValue } from "./terminal/use-storage";

type View = "Month" | "Week" | "Day" | "Timeline";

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
  );
  const [view, setView] = useState<View>(initialDate ? "Day" : "Month");
  const [category, setCategory] = useState("");
  const [region, setRegion] = useState("");
  const [importance, setImportance] = useState("");
  const [ipoOnly, setIpoOnly] = useState(false);
  const [moreFilters, setMoreFilters] = useState(false);
  const [selected, setSelected] = useState(initialEvent ?? "");
  const [filter, setFilter] = useState("");

  const trackedIds = useLocalJson<string[]>(
    "desk-calendar-reminders",
    [],
    (v): v is string[] => Array.isArray(v),
  );

  function toggleTrack(id: string) {
    const next = trackedIds.includes(id)
      ? trackedIds.filter((x) => x !== id)
      : [...trackedIds, id];
    writeLocalValue("desk-calendar-reminders", JSON.stringify(next.slice(0, 100)));
  }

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
      (view === "Timeline" || dates.has(istDate(e.starts_at))) &&
      (!filter ||
        e.title.toLowerCase().includes(filter.trim().toLowerCase())) &&
      (!category || e.category === category) &&
      (!region || e.region === region) &&
      (!importance || e.importance === importance) &&
      (!ipoOnly || e.category.startsWith("ipo")),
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
            disabled={view === "Timeline"}
          >
            <ChevronLeft size={17} />
          </button>
          <h2 aria-live="polite">
            {view === "Timeline"
              ? "Upcoming Timeline"
              : view === "Month"
                ? format(anchor, true)
                : view === "Day"
                  ? format(anchor)
                  : format(first) + " – " + format(last)}
          </h2>
          <button
            className="pill"
            aria-label={"Next " + view.toLowerCase()}
            onClick={() => move(1)}
            disabled={view === "Timeline"}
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
          {(["Month", "Week", "Day", "Timeline"] as const).map((v) => (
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
          placeholder="Search events or companies"
          aria-label="Search events in view"
          onChange={(e) => setFilter(e.target.value)}
        />
        <button
          type="button"
          className="pill fd-filters-toggle"
          aria-expanded={moreFilters}
          aria-controls="calendar-more-filters"
          onClick={() => setMoreFilters((v) => !v)}
        >
          {moreFilters ? "Hide filters" : "Filters"}
        </button>
        <div
          id="calendar-more-filters"
          className={"fd-more-filters" + (moreFilters ? " is-open" : "")}
        >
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
        <button
          type="button"
          className="pill"
          aria-pressed={ipoOnly}
          onClick={() => setIpoOnly((v) => !v)}
        >
          IPO milestones
        </button>
        </div>
      </div>
      <p className="fd-importance-key">
        <span data-level="high">High importance</span>
        <span data-level="medium">Medium</span>
        <span data-level="low">Low</span>
      </p>

      {view === "Timeline" ? (
        visible.length ? (
          <div className="table-scroll">
            <table className="table fd-table">
              <thead>
                <tr>
                  <th>Date &amp; Time (IST)</th>
                  <th>Event</th>
                  <th>Region</th>
                  <th>Status</th>
                  <th className="is-right">Previous</th>
                  <th className="is-right">Forecast</th>
                  <th className="is-right">Actual</th>
                  <th>Track</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((e) => {
                  const tracked = trackedIds.includes(e.id);
                  const confirmed = Boolean(e.verified_at && !demo);
                  return (
                    <tr key={e.id}>
                      <td>
                        {shortDate(e.starts_at, true)} ·{" "}
                        {e.all_day ? "Date only" : istTime(e.starts_at) + " IST"}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="link"
                          style={{ background: "none", border: 0, padding: 0, textAlign: "left" }}
                          onClick={() => setSelected(e.id === selected ? "" : e.id)}
                        >
                          {e.title}
                        </button>
                      </td>
                      <td>{label(e.region)}</td>
                      <td>
                        <StatusBadge
                          tone={confirmed ? "confirmed" : "tentative"}
                          label={e.all_day ? "Date only" : confirmed ? "Confirmed" : "Scheduled"}
                        />
                      </td>
                      <td className="is-right">{e.previous_value ?? "—"}</td>
                      <td className="is-right">{e.consensus_value ?? "—"}</td>
                      <td className="is-right">{e.actual_value ?? "—"}</td>
                      <td>
                        <button
                          type="button"
                          className="fd-trust-btn"
                          aria-pressed={tracked}
                          onClick={() => toggleTrack(e.id)}
                        >
                          {tracked ? <BellRing size={12} /> : <Bell size={12} />}
                          <span>{tracked ? "Tracked" : "Remind"}</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null
      ) : (
        <>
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
        </>
      )}

      {selection && (
        <article className="pad" id="event-details" aria-live="polite">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
            <span className="tag" data-kind={selection.importance}>
              {label(selection.importance)} importance
            </span>
            <StatusBadge
              tone={selection.all_day ? "tentative" : "confirmed"}
              label={selection.all_day ? "Tentative / Date only" : "Confirmed schedule"}
            />
          </div>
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
            <button
              type="button"
              onClick={() => toggleTrack(selection.id)}
              aria-pressed={trackedIds.includes(selection.id)}
            >
              {trackedIds.includes(selection.id) ? (
                <BellRing size={14} />
              ) : (
                <Bell size={14} />
              )}{" "}
              {trackedIds.includes(selection.id) ? "Tracked" : "Track event"}
            </button>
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
