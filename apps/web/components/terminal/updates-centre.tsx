"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck, Check, SlidersHorizontal } from "lucide-react";
import { StatusBadge } from "./status-badge";
import { TerminalPanel, PanelHead } from "./panel";
import { useLocalJson, writeLocalValue } from "./use-storage";

export type UpdateItem = {
  id: string;
  kind:
    | "Breaking News"
    | "Company Announcement"
    | "Corporate Results"
    | "IPO Deadline"
    | "Economic Event";
  title: string;
  subtitle: string;
  href: string;
  timestamp: string;
  timeDisplay: string;
};

const READ_KEY = "desk-updates-read";
const PREFS_KEY = "desk-updates-prefs";

const CATEGORIES: UpdateItem["kind"][] = [
  "Breaking News",
  "Company Announcement",
  "Corporate Results",
  "IPO Deadline",
  "Economic Event",
];

export function UpdatesCentre({
  items,
  demo,
}: {
  items: UpdateItem[];
  demo: boolean;
}) {
  const [filter, setFilter] = useState<string>("All");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const readIds = useLocalJson<string[]>(
    READ_KEY,
    [],
    (v): v is string[] => Array.isArray(v),
  );
  const enabledKinds = useLocalJson<string[]>(
    PREFS_KEY,
    CATEGORIES,
    (v): v is string[] => Array.isArray(v),
  );
  const [showPrefs, setShowPrefs] = useState(false);

  function persistRead(next: string[]) {
    writeLocalValue(READ_KEY, JSON.stringify(next.slice(-500)));
    window.dispatchEvent(new Event("desk-updates-read"));
  }

  function toggleRead(id: string) {
    const next = readIds.includes(id)
      ? readIds.filter((x) => x !== id)
      : [...readIds, id];
    persistRead(next);
  }

  function markAllRead() {
    persistRead([...new Set([...readIds, ...items.map((i) => i.id)])]);
  }

  function toggleKindPref(kind: string) {
    const next = enabledKinds.includes(kind)
      ? enabledKinds.filter((k) => k !== kind)
      : [...enabledKinds, kind];
    writeLocalValue(PREFS_KEY, JSON.stringify(next));
  }

  const visible = useMemo(() => {
    return items.filter(
      (item) =>
        enabledKinds.includes(item.kind) &&
        (filter === "All" || item.kind === filter) &&
        (!unreadOnly || !readIds.includes(item.id)),
    );
  }, [items, enabledKinds, filter, unreadOnly, readIds]);

  const unreadCount = items.filter(
    (i) => enabledKinds.includes(i.kind) && !readIds.includes(i.id),
  ).length;

  return (
    <div className="stack">
      <TerminalPanel ariaLabel="Updates Centre">
        <PanelHead
          title="Updates Feed"
          icon={<Bell size={15} />}
          badge={
            <StatusBadge
              tone={unreadCount > 0 ? "live" : "neutral"}
              label={`${unreadCount} unread`}
            />
          }
          meta={
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                type="button"
                className="fd-trust-btn"
                onClick={markAllRead}
                disabled={unreadCount === 0}
              >
                <CheckCheck size={13} /> Mark all read
              </button>
              <button
                type="button"
                className="fd-trust-btn"
                aria-expanded={showPrefs}
                onClick={() => setShowPrefs((v) => !v)}
              >
                <SlidersHorizontal size={13} /> Preferences
              </button>
            </div>
          }
        />

        {showPrefs && (
          <div className="fd-panel-body" style={{ borderBottom: "1px solid var(--border)", background: "var(--bg-secondary)" }}>
            <strong style={{ fontSize: 12, display: "block", marginBottom: 8 }}>
              Visible update categories (stored in browser)
            </strong>
            <div className="pills">
              {CATEGORIES.map((k) => (
                <button
                  key={k}
                  type="button"
                  className="pill"
                  aria-pressed={enabledKinds.includes(k)}
                  onClick={() => toggleKindPref(k)}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="controls">
          <div className="pills" role="group" aria-label="Filter updates">
            {["All", ...CATEGORIES].map((k) => (
              <button
                key={k}
                type="button"
                className="pill"
                aria-pressed={filter === k}
                onClick={() => setFilter(k)}
              >
                {k}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="pill"
            aria-pressed={unreadOnly}
            onClick={() => setUnreadOnly((v) => !v)}
          >
            Unread only
          </button>
        </div>

        {visible.length ? (
          <ul className="fd-feed-list">
            {visible.map((item) => {
              const isRead = readIds.includes(item.id);
              return (
                <li
                  key={item.id}
                  className="fd-feed-item"
                  style={{ opacity: isRead ? 0.72 : 1 }}
                >
                  <Link
                    href={item.href}
                    className="fd-feed-main"
                    onClick={() => {
                      if (!isRead) toggleRead(item.id);
                    }}
                  >
                    <div className="fd-feed-meta">
                      <StatusBadge
                        tone={
                          item.kind === "Breaking News"
                            ? "breaking"
                            : item.kind === "IPO Deadline"
                              ? "warning"
                              : demo
                                ? "demo"
                                : "verified"
                        }
                        label={item.kind}
                      />
                      <span>{item.timeDisplay}</span>
                      {!isRead && <StatusBadge tone="live" label="New" />}
                    </div>
                    <span className="fd-feed-title">{item.title}</span>
                    <span className="fd-feed-sub">{item.subtitle}</span>
                  </Link>
                  <button
                    type="button"
                    className="fd-trust-btn"
                    aria-label={isRead ? "Mark as unread" : "Mark as read"}
                    onClick={() => toggleRead(item.id)}
                  >
                    <Check size={12} />
                    <span>{isRead ? "Read" : "Mark read"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="fd-panel-body muted">
            No matching updates right now.
          </div>
        )}
      </TerminalPanel>
      <p className="note">
        Read/unread state is stored locally in this browser. Server-side push and account notification sync require Codex backend integration (documented in GEMINI_HANDOFF.md).
      </p>
    </div>
  );
}
