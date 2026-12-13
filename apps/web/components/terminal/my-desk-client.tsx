"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Bookmark,
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  FileText,
  Newspaper,
  Plus,
  Trash2,
} from "lucide-react";
import type { Article, CalendarEvent, Filing, Ipo } from "@filing-desk/shared";
import { istDate, istTime, label, shortDate, band, ipoStatus } from "@/lib/format";
import { TerminalPanel, PanelHead } from "./panel";
import { StatusBadge } from "./status-badge";
import { useLocalJson, writeLocalValue } from "./use-storage";

type Tab = "Everything" | "Companies" | "IPOs" | "Calendar" | "Saved";
type WidgetId = "companies" | "ipos" | "news" | "filings" | "calendar" | "reminders" | "saved";

const DEFAULT_ORDER: WidgetId[] = [
  "companies",
  "ipos",
  "news",
  "filings",
  "calendar",
  "reminders",
  "saved",
];

type SavedEntry = {
  id: string;
  title: string;
  href: string;
  kind: "article" | "ipo" | "company";
};

type ReminderItem = {
  id: string;
  text: string;
  date: string;
};

function readSavedRaw() {
  try {
    return localStorage.getItem("filing-desk-demo-saved") || "[]";
  } catch {
    return "[]";
  }
}

function subscribeSaved(cb: () => void) {
  window.addEventListener("desk-saved", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("desk-saved", cb);
    window.removeEventListener("storage", cb);
  };
}

export function MyDeskClient({
  news,
  filings,
  ipos,
  events,
  demo,
  serverCompanies,
  serverSavedArticles,
  serverTrackedIpos,
}: {
  news: Article[];
  filings: Filing[];
  ipos: Ipo[];
  events: CalendarEvent[];
  demo: boolean;
  serverCompanies: string[];
  serverSavedArticles: { id: string; slug: string; headline: string }[];
  serverTrackedIpos: { id: string; slug: string; company_name: string }[];
}) {
  const [tab, setTab] = useState<Tab>("Everything");
  const order = useLocalJson<WidgetId[]>(
    "desk-mydesk-order",
    DEFAULT_ORDER,
    (v): v is WidgetId[] => Array.isArray(v) && v.length > 0,
  );
  const reminders = useLocalJson<ReminderItem[]>(
    "desk-personal-reminders",
    [],
    (v): v is ReminderItem[] => Array.isArray(v),
  );
  const [remText, setRemText] = useState("");
  const [remDate, setRemDate] = useState("");

  const savedRaw = useSyncExternalStore(subscribeSaved, readSavedRaw, () => "[]");
  let localSaved: SavedEntry[] = [];
  try {
    const parsed = JSON.parse(savedRaw);
    if (Array.isArray(parsed)) localSaved = parsed;
  } catch {}

  function moveWidget(id: WidgetId, dir: -1 | 1) {
    const idx = order.indexOf(id);
    if (idx < 0) return;
    const target = idx + dir;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[idx], next[target]] = [next[target], next[idx]];
    writeLocalValue("desk-mydesk-order", JSON.stringify(next));
  }

  function addReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!remText.trim()) return;
    const next = [
      ...reminders,
      { id: String(Date.now()), text: remText.trim(), date: remDate },
    ].slice(0, 40);
    setRemText("");
    setRemDate("");
    writeLocalValue("desk-personal-reminders", JSON.stringify(next));
  }

  function removeReminder(id: string) {
    const next = reminders.filter((r) => r.id !== id);
    writeLocalValue("desk-personal-reminders", JSON.stringify(next));
  }

  const followedSymbols = [
    ...new Set([
      ...serverCompanies,
      ...localSaved.filter((s) => s.kind === "company").map((s) => s.title),
    ]),
  ];

  const trackedIpoNames = [
    ...new Set([
      ...serverTrackedIpos.map((i) => i.company_name),
      ...localSaved.filter((s) => s.kind === "ipo").map((s) => s.title),
    ]),
  ];

  const savedArticles = [
    ...serverSavedArticles.map((a) => ({
      id: a.id,
      title: a.headline,
      href: "/news/" + a.slug,
      kind: "article" as const,
    })),
    ...localSaved.filter((s) => s.kind === "article"),
  ];

  const relevantFilings = followedSymbols.length
    ? filings.filter(
        (f) =>
          (f.symbol && followedSymbols.includes(f.symbol.toUpperCase())) ||
          followedSymbols.some((c) =>
            f.company_name.toUpperCase().includes(c.toUpperCase()),
          ),
      )
    : filings.slice(0, 5);

  const relevantNews = followedSymbols.length
    ? news.filter((n) =>
        n.companies.some((c) =>
          followedSymbols.some((f) => c.toUpperCase().includes(f.toUpperCase())),
        ),
      )
    : news.slice(0, 5);

  const visibleInTab = (id: WidgetId) => {
    if (tab === "Everything") return true;
    if (tab === "Companies") return id === "companies" || id === "filings" || id === "news";
    if (tab === "IPOs") return id === "ipos";
    if (tab === "Calendar") return id === "calendar" || id === "reminders";
    if (tab === "Saved") return id === "saved";
    return true;
  };

  function widgetControls(id: WidgetId) {
    const idx = order.indexOf(id);
    return (
      <div className="fd-widget-reorder" aria-label="Reorder widget">
        <button
          type="button"
          className="fd-trust-btn"
          disabled={idx <= 0}
          aria-label={`Move ${id} up`}
          onClick={() => moveWidget(id, -1)}
        >
          <ArrowUp size={12} />
        </button>
        <button
          type="button"
          className="fd-trust-btn"
          disabled={idx >= order.length - 1}
          aria-label={`Move ${id} down`}
          onClick={() => moveWidget(id, 1)}
        >
          <ArrowDown size={12} />
        </button>
      </div>
    );
  }

  const widgets: Record<WidgetId, React.ReactNode> = {
    companies: (
      <TerminalPanel key="companies" ariaLabel="Followed companies">
        <PanelHead
          title="Followed Companies"
          icon={<Building2 size={15} />}
          href="/watchlist"
          linkLabel="Manage"
          meta={widgetControls("companies")}
        />
        <div className="fd-panel-body">
          {followedSymbols.length ? (
            <div className="pills">
              {followedSymbols.map((sym) => (
                <Link
                  key={sym}
                  href={`/filings?company=${encodeURIComponent(sym)}`}
                  className="pill"
                >
                  {sym}
                </Link>
              ))}
            </div>
          ) : (
            <p className="muted" style={{ margin: 0 }}>
              No companies followed yet.{" "}
              <Link href="/watchlist" className="link">
                Add symbols to your watchlist →
              </Link>
            </p>
          )}
        </div>
      </TerminalPanel>
    ),
    ipos: (
      <TerminalPanel key="ipos" ariaLabel="Tracked IPOs">
        <PanelHead
          title="Tracked IPOs"
          icon={<ChartNoAxesCombined size={15} />}
          href="/ipos"
          linkLabel="IPO Centre"
          meta={widgetControls("ipos")}
        />
        <ul className="fd-feed-list">
          {(trackedIpoNames.length
            ? ipos.filter((i) => trackedIpoNames.includes(i.company_name))
            : ipos.slice(0, 4)
          ).map((i) => (
            <li key={i.id}>
              <Link href={`/ipos/${i.slug}`} className="fd-feed-item">
                <div className="fd-feed-main">
                  <span className="fd-feed-title">{i.company_name}</span>
                  <span className="fd-feed-sub">
                    {i.segment === "sme" ? "SME" : "Mainboard"} · {band(i.price_low, i.price_high)}
                  </span>
                </div>
                <StatusBadge tone={i.status === "open" ? "live" : "neutral"} label={ipoStatus(i.status)} />
              </Link>
            </li>
          ))}
          {!ipos.length && (
            <li className="fd-panel-body muted">No verified IPO records available yet.</li>
          )}
        </ul>
      </TerminalPanel>
    ),
    news: (
      <TerminalPanel key="news" ariaLabel="Relevant financial news">
        <PanelHead
          title="Relevant News"
          icon={<Newspaper size={15} />}
          href="/news"
          linkLabel="All news"
          meta={widgetControls("news")}
        />
        <ul className="fd-feed-list">
          {(relevantNews.length ? relevantNews : news.slice(0, 4)).map((a) => (
            <li key={a.id}>
              <Link href={`/news/${a.slug}`} className="fd-feed-item">
                <div className="fd-feed-main">
                  <div className="fd-feed-meta">
                    <span>{label(a.category)}</span>
                    <span>{shortDate(a.published_at)} · {istTime(a.published_at)} IST</span>
                  </div>
                  <span className="fd-feed-title">{a.headline}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </TerminalPanel>
    ),
    filings: (
      <TerminalPanel key="filings" ariaLabel="Relevant corporate filings">
        <PanelHead
          title="Relevant Filings"
          icon={<FileText size={15} />}
          href="/filings"
          linkLabel="Filing Radar"
          meta={widgetControls("filings")}
        />
        <ul className="fd-feed-list">
          {relevantFilings.slice(0, 5).map((f) => (
            <li key={f.id}>
              <Link href={`/filings/${f.id}`} className="fd-feed-item">
                <div className="fd-feed-main">
                  <div className="fd-feed-meta">
                    <span>{f.company_name}</span>
                    <span>{label(f.category)}</span>
                  </div>
                  <span className="fd-feed-title">{f.title}</span>
                </div>
                <span className="muted" style={{ fontSize: 11 }}>{shortDate(f.announced_at)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </TerminalPanel>
    ),
    calendar: (
      <TerminalPanel key="calendar" ariaLabel="Personal calendar">
        <PanelHead
          title="Upcoming Events"
          icon={<CalendarDays size={15} />}
          href="/calendar"
          linkLabel="Full calendar"
          meta={widgetControls("calendar")}
        />
        <ul className="fd-feed-list">
          {events.slice(0, 5).map((e) => (
            <li key={e.id}>
              <Link
                href={`/calendar?date=${istDate(e.starts_at)}&event=${encodeURIComponent(e.id)}`}
                className="fd-feed-item"
              >
                <div className="fd-feed-main">
                  <span className="fd-feed-title">{e.title}</span>
                  <span className="fd-feed-sub">
                    {shortDate(e.starts_at, true)} · {e.all_day ? "Date only" : `${istTime(e.starts_at)} IST`} · {label(e.region)}
                  </span>
                </div>
                <StatusBadge
                  tone={e.importance === "high" ? "breaking" : e.importance === "medium" ? "warning" : "neutral"}
                  label={label(e.importance)}
                />
              </Link>
            </li>
          ))}
        </ul>
      </TerminalPanel>
    ),
    reminders: (
      <TerminalPanel key="reminders" ariaLabel="Personal reminders">
        <PanelHead
          title="Personal Reminders"
          icon={<Bell size={15} />}
          meta={widgetControls("reminders")}
          badge={<StatusBadge tone={demo ? "demo" : "neutral"} label="Browser stored" />}
        />
        <div className="fd-panel-body">
          <form onSubmit={addReminder} className="controls" style={{ padding: 0, border: 0, marginBottom: 12 }}>
            <input
              type="text"
              className="control"
              placeholder="e.g. Check Q3 results or IPO allotment"
              aria-label="Reminder note"
              value={remText}
              onChange={(e) => setRemText(e.target.value)}
              style={{ flex: "1 1 180px" }}
            />
            <input
              type="date"
              className="control"
              aria-label="Reminder date"
              value={remDate}
              onChange={(e) => setRemDate(e.target.value)}
            />
            <button type="submit" className="button primary">
              <Plus size={14} /> Add
            </button>
          </form>
          {reminders.length ? (
            <ul className="fd-feed-list" style={{ border: "1px solid var(--border)", borderRadius: 8 }}>
              {reminders.map((r) => (
                <li key={r.id} className="fd-feed-item">
                  <div className="fd-feed-main">
                    <span className="fd-feed-title">{r.text}</span>
                    {r.date && <span className="fd-feed-sub">{r.date}</span>}
                  </div>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Delete reminder"
                    onClick={() => removeReminder(r.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted" style={{ margin: 0 }}>No personal reminders added yet.</p>
          )}
        </div>
      </TerminalPanel>
    ),
    saved: (
      <TerminalPanel key="saved" ariaLabel="Saved articles and documents">
        <PanelHead
          title="Saved Articles & Bookmarks"
          icon={<Bookmark size={15} />}
          href="/watchlist"
          linkLabel="Watchlist"
          meta={widgetControls("saved")}
        />
        <ul className="fd-feed-list">
          {savedArticles.length ? (
            savedArticles.map((a) => (
              <li key={a.id}>
                <Link href={a.href} className="fd-feed-item">
                  <span className="fd-feed-title">{a.title}</span>
                  <StatusBadge tone="neutral" label="Saved" />
                </Link>
              </li>
            ))
          ) : (
            <li className="fd-panel-body muted">
              Bookmark articles on the News Desk to read them later here.
            </li>
          )}
        </ul>
      </TerminalPanel>
    ),
  };

  return (
    <div className="stack">
      <div className="controls status-tabs" role="tablist" aria-label="My Desk sections">
        {(["Everything", "Companies", "IPOs", "Calendar", "Saved"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            className={`pill ${tab === t ? "is-active" : ""}`}
            aria-selected={tab === t}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="two-columns" style={{ marginTop: 0 }}>
        {order.filter(visibleInTab).map((id) => widgets[id])}
      </div>
    </div>
  );
}
