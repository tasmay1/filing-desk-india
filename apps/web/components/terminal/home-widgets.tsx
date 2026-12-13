"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import {
  Activity,
  Bookmark,
  Calculator,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { change, coordinates, quoteNumber, type Series } from "@/lib/markets";
import { istTime, shortDate, label } from "@/lib/format";
import { StatusBadge } from "./status-badge";
import { TerminalPanel, PanelHead, UnavailableModule } from "./panel";
import { useLocalJson, useLocalString, writeLocalValue } from "./use-storage";

export function BenchmarkChartWidget({
  series,
  demo,
}: {
  series?: Series;
  demo: boolean;
}) {
  if (!series || series.points.length < 2) {
    return (
      <TerminalPanel ariaLabel="Nifty 50 benchmark chart">
        <PanelHead
          title="Nifty 50 Chart"
          icon={<TrendingUp size={15} aria-hidden="true" />}
          href="/markets"
          linkLabel="Markets"
          badge={<StatusBadge tone="unavailable" label="Unavailable" />}
        />
        <div className="fd-panel-body">
          <UnavailableModule
            title="Index chart unavailable"
            reason="Authorised market data observations are required to plot index history."
            actionHref="/markets"
            actionLabel="Open Markets"
          />
        </div>
      </TerminalPanel>
    );
  }

  const { last, points } = series;
  const values = points.map((p) => Number(p.value));
  const high = Math.max(...values);
  const low = Math.min(...values);
  const open = values[0];
  const xy = coordinates(points, 420, 110);
  const poly = xy.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const trend = Number(last.change_percent) < 0 ? "down" : "up";

  return (
    <TerminalPanel ariaLabel={`${last.display_name} chart`}>
      <PanelHead
        title={`${last.display_name} Chart`}
        icon={<TrendingUp size={15} aria-hidden="true" />}
        href={`/markets?symbol=${encodeURIComponent(last.symbol)}`}
        linkLabel="Full chart"
        badge={
          <StatusBadge
            tone={demo ? "demo" : "delayed"}
            label={demo ? "Demo" : label(last.frequency)}
          />
        }
      />
      <div className="fd-panel-body" data-trend={trend}>
        <div className="fd-mini-chart-head">
          <div>
            <div className="fd-mini-chart-price">
              <strong>{quoteNumber(last.value)}</strong>
              <span>{change(last.change_percent)}</span>
            </div>
            <small className="muted">
              {shortDate(last.observed_at)} · {istTime(last.observed_at)} IST
            </small>
          </div>
          <span className="fd-badge" data-tone={trend}>
            {last.symbol}
          </span>
        </div>
        <svg
          className="fd-mini-chart-svg"
          viewBox="0 -6 420 122"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="fd-bench-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
            </linearGradient>
          </defs>
          {[0, 27.5, 55, 82.5, 110].map((y) => (
            <line
              key={y}
              x1={0}
              x2={420}
              y1={y}
              y2={y}
              stroke="var(--border)"
              strokeDasharray="3 4"
            />
          ))}
          <polygon points={`0,114 ${poly} 420,114`} fill="url(#fd-bench-grad)" />
          <polyline
            points={poly}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <dl className="fd-mini-stats">
          <div>
            <dt>Open</dt>
            <dd>{quoteNumber(open)}</dd>
          </div>
          <div>
            <dt>High</dt>
            <dd>{quoteNumber(high)}</dd>
          </div>
          <div>
            <dt>Low</dt>
            <dd>{quoteNumber(low)}</dd>
          </div>
        </dl>
      </div>
    </TerminalPanel>
  );
}

export function MarketBreadthHeatmapWidget({
  series,
  demo,
}: {
  series: Series[];
  demo: boolean;
}) {
  if (!series.length) {
    return (
      <TerminalPanel ariaLabel="Market breadth and heatmap">
        <PanelHead
          title="Market Breadth & Heatmap"
          icon={<Activity size={15} aria-hidden="true" />}
          href="/markets"
          linkLabel="Markets"
          badge={<StatusBadge tone="unavailable" label="Unavailable" />}
        />
        <div className="fd-panel-body">
          <UnavailableModule
            title="Market breadth unavailable"
            reason="Advancers, decliners, and sector heatmap tiles populate once authorised market feeds are connected."
          />
        </div>
      </TerminalPanel>
    );
  }

  const advancers = series.filter((s) => Number(s.last.change_percent ?? 0) >= 0).length;
  const decliners = series.length - advancers;
  const upPct = Math.round((advancers / series.length) * 100);

  return (
    <TerminalPanel ariaLabel="Market breadth and asset heatmap">
      <PanelHead
        title="Market Snapshot Heatmap"
        icon={<Activity size={15} aria-hidden="true" />}
        href="/markets"
        linkLabel="All instruments"
        badge={
          <StatusBadge
            tone={demo ? "demo" : "delayed"}
            label={demo ? "Demo" : "Tracked assets"}
          />
        }
      />
      <div className="fd-panel-body">
        <div className="fd-breadth-legend">
          <span style={{ color: "var(--market-up)" }}>
            Advancing: {advancers} ({upPct}%)
          </span>
          <span style={{ color: "var(--market-down)" }}>
            Declining: {decliners} ({100 - upPct}%)
          </span>
        </div>
        <div className="fd-breadth-bar" aria-hidden="true">
          <div className="fd-breadth-up" style={{ width: `${upPct}%` }} />
          <div className="fd-breadth-down" style={{ width: `${100 - upPct}%` }} />
        </div>
        <div className="fd-heatmap-grid">
          {series.slice(0, 8).map((s) => {
            const q = s.last;
            const trend = Number(q.change_percent) < 0 ? "down" : "up";
            return (
              <Link
                key={q.symbol}
                href={`/markets?symbol=${encodeURIComponent(q.symbol)}`}
                className="fd-heat-tile"
                data-trend={trend}
              >
                <small>{q.display_name}</small>
                <strong>{quoteNumber(q.value)}</strong>
                <span>{change(q.change_percent)}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </TerminalPanel>
  );
}

type SavedEntry = {
  id: string;
  title: string;
  href: string;
  kind: "article" | "ipo" | "company";
};

function readSavedSnapshot() {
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

export function WatchlistSnapshotWidget({ demo }: { demo: boolean }) {
  const raw = useSyncExternalStore(subscribeSaved, readSavedSnapshot, () => "[]");
  let items: SavedEntry[] = [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) items = parsed.slice(-5).reverse();
  } catch {}

  return (
    <TerminalPanel ariaLabel="Watchlist snapshot">
      <PanelHead
        title="Watchlist"
        icon={<Bookmark size={15} aria-hidden="true" />}
        href="/watchlist"
        linkLabel="Manage"
        badge={
          items.length ? (
            <StatusBadge tone="neutral" label={`${items.length} saved`} />
          ) : undefined
        }
      />
      {items.length ? (
        <ul className="fd-feed-list">
          {items.map((item) => (
            <li key={`${item.kind}-${item.id}`}>
              <Link href={item.href} className="fd-feed-item">
                <div className="fd-feed-main">
                  <span className="fd-feed-title">{item.title}</span>
                  <span className="fd-feed-sub">{item.kind.toUpperCase()}</span>
                </div>
                <StatusBadge tone="neutral" label={item.kind} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="fd-panel-body">
          <p className="muted" style={{ margin: 0, lineHeight: 1.55 }}>
            {demo
              ? "Save stories, IPOs, or add NSE/BSE company symbols in this browser to track them here."
              : "Track companies, IPOs, and briefings in your Watchlist or My Desk."}
          </p>
          <div className="actions" style={{ marginBottom: 0 }}>
            <Link href="/watchlist">Open Watchlist</Link>
            <Link href="/my-desk">Open My Desk</Link>
          </div>
        </div>
      )}
    </TerminalPanel>
  );
}

type VisitCounts = {
  news: number;
  filings: number;
  ipos: number;
  events: number;
};

export function SinceLastVisitWidget({
  newsCount,
  filingsCount,
  iposCount,
  eventsCount,
}: {
  newsCount: number;
  filingsCount: number;
  iposCount: number;
  eventsCount: number;
}) {
  const prevVisit = useLocalString("desk-last-visit", "");
  const prevCounts = useLocalJson<VisitCounts | null>("desk-last-counts", null);

  useEffect(() => {
    const id = setTimeout(() => {
      writeLocalValue("desk-last-visit", new Date().toISOString());
      writeLocalValue(
        "desk-last-counts",
        JSON.stringify({
          news: newsCount,
          filings: filingsCount,
          ipos: iposCount,
          events: eventsCount,
        }),
      );
    }, 3000);
    return () => clearTimeout(id);
  }, [newsCount, filingsCount, iposCount, eventsCount]);

  const deltaNews = prevCounts ? Math.max(0, newsCount - prevCounts.news) : newsCount;
  const deltaFilings = prevCounts ? Math.max(0, filingsCount - prevCounts.filings) : filingsCount;
  const deltaIpos = prevCounts ? Math.max(0, iposCount - prevCounts.ipos) : iposCount;
  const deltaEvents = prevCounts ? Math.max(0, eventsCount - prevCounts.events) : eventsCount;

  return (
    <TerminalPanel ariaLabel="Since your last visit">
      <PanelHead
        title="Since Your Last Visit"
        icon={<Sparkles size={15} aria-hidden="true" />}
        href="/updates"
        linkLabel="Updates"
        badge={
          <StatusBadge
            tone={deltaNews + deltaFilings > 0 ? "live" : "neutral"}
            label={prevVisit ? "Updated" : "New session"}
          />
        }
      />
      <div className="fd-panel-body">
        <div className="fd-calc-grid">
          <Link href="/news" className="fd-calc-tile">
            <span>Stories</span>
            <StatusBadge tone={deltaNews > 0 ? "verified" : "neutral"} label={`+${deltaNews}`} />
          </Link>
          <Link href="/filings" className="fd-calc-tile">
            <span>Filings</span>
            <StatusBadge tone={deltaFilings > 0 ? "verified" : "neutral"} label={`+${deltaFilings}`} />
          </Link>
          <Link href="/ipos" className="fd-calc-tile">
            <span>IPO updates</span>
            <StatusBadge tone={deltaIpos > 0 ? "verified" : "neutral"} label={`+${deltaIpos}`} />
          </Link>
          <Link href="/calendar" className="fd-calc-tile">
            <span>Events</span>
            <StatusBadge tone={deltaEvents > 0 ? "verified" : "neutral"} label={`+${deltaEvents}`} />
          </Link>
        </div>
        <p className="muted" style={{ margin: "10px 0 0", fontSize: 11 }}>
          {prevVisit
            ? `Last desk check: ${shortDate(prevVisit)} · ${istTime(prevVisit)} IST`
            : "Stored locally in this browser. Server-side sync documented for Codex."}
        </p>
      </div>
    </TerminalPanel>
  );
}

export function PopularCalculatorsWidget() {
  const popular = [
    ["SIP Returns", "/calculators?tool=sip"],
    ["Step-up SIP", "/calculators?tool=stepup"],
    ["Brokerage & STT", "/calculators?tool=brokerage"],
    ["IPO Lot Cost", "/calculators?tool=ipo"],
    ["EMI Planner", "/calculators?tool=emi"],
    ["Valuation Lab", "/valuation-lab"],
  ] as const;

  return (
    <TerminalPanel ariaLabel="Popular financial calculators">
      <PanelHead
        title="Popular Calculators"
        icon={<Calculator size={15} aria-hidden="true" />}
        href="/calculators"
        linkLabel="All tools"
      />
      <div className="fd-panel-body">
        <div className="fd-calc-grid">
          {popular.map(([name, href]) => (
            <Link key={href} href={href} className="fd-calc-tile">
              <span>{name}</span>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </div>
    </TerminalPanel>
  );
}
