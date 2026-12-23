"use client";

import type { ReactNode } from "react";
import { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChartNoAxesCombined,
  CircleCheck,
  Clock3,
  FileText,
  Flag,
  MapPin,
  Megaphone,
  Wallet,
} from "lucide-react";
import { Issuer } from "./identity";
import type { Milestone } from "@/lib/ipo-milestones";

type Fact = [string, string | number | null | undefined];
const textValue = (value: Fact[1]) =>
  value == null || value === "—" ? "Not confirmed" : value;

function subscribeTick(cb: () => void) {
  const id = setInterval(cb, 60000);
  return () => clearInterval(id);
}
const getTick = () => Math.floor(Date.now() / 60000);

function countdownText(iso: string | null | undefined, minuteBucket: number) {
  if (!iso || minuteBucket === 0) return null;
  const target = Date.parse(iso + "T11:30:00Z"); // 17:00 IST close / 10:00 IST open approx
  if (!Number.isFinite(target)) return null;
  const diffMin = Math.round((target - minuteBucket * 60000) / 60000);
  if (diffMin <= 0) return null;
  const days = Math.floor(diffMin / 1440);
  const hours = Math.floor((diffMin % 1440) / 60);
  const mins = diffMin % 60;
  return days > 0 ? `${days}d ${hours}h` : `${hours}h ${mins}m`;
}

export function IpoOverview({
  company,
  segment,
  status,
  updated,
  investment,
  investmentLabel,
  shares,
  facts,
  steps,
  allotmentUrl,
  hidden = [],
  children,
}: {
  company: string;
  segment: string;
  status: string;
  updated: string;
  investment: string;
  investmentLabel: string;
  shares?: string;
  facts: Fact[];
  steps: Milestone[];
  allotmentUrl?: string | null;
  /** Section ids that this page does not render. */
  hidden?: string[];
  children?: ReactNode;
}) {
  const icons = [Megaphone, Flag, Clock3, CircleCheck, MapPin];
  const metricIcons = [
    CalendarDays,
    Wallet,
    ChartNoAxesCombined,
    FileText,
    CalendarDays,
    MapPin,
  ];
  const minuteBucket = useSyncExternalStore(subscribeTick, getTick, () => 0);

  const openStep = steps.find((s) => s.label === "Opening");
  const closeStep = steps.find((s) => s.label === "Closing");
  const openCountdown =
    openStep?.state === "future" ? countdownText(openStep.iso, minuteBucket) : null;
  const closeCountdown =
    closeStep && (closeStep.state === "future" || closeStep.state === "today")
      ? countdownText(closeStep.iso, minuteBucket)
      : null;

  return (
    <div className="stack" style={{ marginBottom: 24 }}>
      <p
        className="note"
        style={{ display: "flex", alignItems: "center", gap: 7, margin: 0 }}
      >
        <Clock3 size={14} />
        {updated}
      </p>
      <section
        className="panel"
        aria-label="IPO at a glance"
        style={{ overflow: "hidden" }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 20,
            flexWrap: "wrap",
            padding: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
            <Issuer name={company} />
            <div>
              <h2 style={{ margin: "0 0 8px", fontSize: "clamp(1.2rem, 2.2vw, 1.75rem)" }}>
                {company} IPO
              </h2>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span className="tag">{segment}</span>
                <span className="tag" data-kind={status.toLowerCase()}>
                  {status}
                </span>
                {openCountdown && openStep && (
                  <span className="fd-badge" data-tone="confirmed">
                    Opens in {openCountdown} ({openStep.date})
                  </span>
                )}
                {!openCountdown && closeCountdown && closeStep && (
                  <span className="fd-badge" data-tone="live">
                    Closes in {closeCountdown} ({closeStep.date})
                  </span>
                )}
              </div>
            </div>
          </div>
          <div style={{ display: "grid", gap: 5, justifyItems: "start" }}>
            <small>{investmentLabel}</small>
            <strong style={{ fontSize: "1.65rem", fontVariantNumeric: "tabular-nums" }}>
              {textValue(investment)}
            </strong>
            {shares && <small>{shares}</small>}
            {allotmentUrl ? (
              <a
                className="button"
                href={allotmentUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Check allotment ↗
              </a>
            ) : (
              <a className="button" href="#allotment">
                Allotment information ↓
              </a>
            )}
          </div>
        </div>
        <dl
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,145px),1fr))",
            margin: 0,
            borderTop: "1px solid var(--border)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          {facts.map(([name, value], index) => {
            const Icon = metricIcons[index % metricIcons.length];
            return (
              <div
                key={name}
                style={{
                  padding: "16px",
                  borderRight: "1px solid var(--border)",
                }}
              >
                <dt
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    letterSpacing: ".04em",
                    marginBottom: 7,
                  }}
                >
                  <Icon size={14} />
                  {name}
                </dt>
                <dd style={{ margin: 0, fontSize: 14, fontWeight: 650, overflowWrap: "anywhere" }}>
                  {textValue(value)}
                </dd>
              </div>
            );
          })}
        </dl>
        <div style={{ padding: "24px 12px 20px", overflowX: "auto" }}>
          <ol
            aria-label="IPO timeline"
            style={{
              listStyle: "none",
              display: "grid",
              gridTemplateColumns: `repeat(${steps.length}, minmax(108px, 1fr))`,
              padding: 0,
              margin: 0,
            }}
          >
            {steps.map((step, index) => {
              const Icon = icons[index % icons.length];
              return (
                <li
                  key={step.label}
                  style={{
                    position: "relative",
                    textAlign: "center",
                    minWidth: 0,
                    padding: "0 4px",
                    display: "grid",
                    justifyItems: "center",
                    gap: 6,
                  }}
                >
                  {index < steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        top: 16,
                        left: "50%",
                        width: "100%",
                        height: 2,
                        background:
                          step.state === "past"
                            ? "var(--accent-primary)"
                            : "var(--border)",
                      }}
                    />
                  )}
                  <span
                    style={{
                      position: "relative",
                      width: 34,
                      height: 34,
                      display: "grid",
                      placeItems: "center",
                      borderRadius: "50%",
                      background:
                        step.state === "past"
                          ? "var(--accent-primary)"
                          : step.state === "today"
                            ? "var(--info)"
                            : "var(--text-secondary)",
                      color:
                        step.state === "past"
                          ? "var(--on-accent)"
                          : "#ffffff",
                    }}
                  >
                    <Icon size={16} />
                  </span>
                  <strong style={{ fontSize: 13, overflowWrap: "anywhere" }}>
                    {textValue(step.date)}
                  </strong>
                  <small>{step.label}</small>
                  <span
                    className="fd-badge"
                    data-tone={step.confirmed ? "confirmed" : "tentative"}
                  >
                    {step.confirmed ? "Confirmed" : "Tentative"}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
      <nav
        aria-label="IPO page sections"
        style={{ display: "flex", gap: 8, flexWrap: "wrap", position: "sticky", top: 0, zIndex: 2 }}
      >
        {[
          ["Subscription", "subscription"],
          ["IPO details", "issue-details"],
          ["Lot size", "lot-size"],
          ["Allotment", "allotment"],
          ["Reservation", "reservation"],
          ["Financials", "financials"],
          ["Valuations", "valuations"],
        ].filter(([, id]) => !hidden.includes(id)).map(([name, id]) => (
          <a className="button" key={id} href={"#" + id}>
            {name}
          </a>
        ))}
      </nav>
      {children}
    </div>
  );
}

export function IpoDemand({
  company,
  rows,
  updated,
}: {
  company: string;
  rows: [string, number | null | undefined][];
  updated: string;
}) {
  const max = Math.max(1, ...rows.map(([, value]) => Number(value ?? 0)));
  // No verified figures yet: one plain sentence instead of a table of "Unavailable".
  if (rows.every(([, value]) => value == null))
    return (
      <section
        id="subscription"
        className="panel pad"
        style={{ scrollMarginTop: 90, marginBottom: 20 }}
      >
        <h2>{company} IPO subscription</h2>
        <p className="note">
          Subscription figures are not available yet. They appear here once
          verified figures are published.
        </p>
      </section>
    );
  return (
    <section
      id="subscription"
      className="panel pad"
      style={{ scrollMarginTop: 90, marginBottom: 20 }}
    >
      <div className="panel-head">
        <h2>{company} IPO subscription</h2>
        <a className="link" href="#subscription-history">
          View details ↓
        </a>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))",
          gap: "18px 28px",
          margin: "18px 0",
        }}
      >
        {rows.map(([category, value]) => (
          <div key={category}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
              <span>{category}</span>
              <strong>{value == null ? "Unavailable" : Number(value).toFixed(2) + "×"}</strong>
            </div>
            <div
              aria-label={
                category +
                (value == null
                  ? ": data unavailable"
                  : ": " + value + " times subscribed")
              }
              style={{
                height: 6,
                borderRadius: 8,
                background: "var(--bg-secondary)",
                overflow: "hidden",
              }}
            >
              {value != null && (
                <div
                  style={{
                    height: "100%",
                    width: Math.max(0, Math.min(100, (Number(value) / max) * 100)) + "%",
                    background: "var(--accent-primary)",
                    borderRadius: 8,
                  }}
                />
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="note">{updated}</p>
    </section>
  );
}

export function IpoLot({
  shares,
  cap,
  cost,
  minimum,
}: {
  shares: string;
  cap: string;
  cost: string;
  minimum?: string;
}) {
  return (
    <section id="lot-size" className="panel pad" style={{ scrollMarginTop: 90 }}>
      <h2>Market lot size</h2>
      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th>Application</th>
              <th>Shares</th>
              <th>Amount at cap</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>One lot</td>
              <td>{textValue(shares)}</td>
              <td>{textValue(cost)}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="note">
        {minimum
          ? "Minimum application at cap: " + minimum + "."
          : "One lot is not necessarily the minimum application, especially for SME issues."}{" "}
        Price band: {textValue(cap)}.
      </p>
      <Link className="link" href="/calculators/ipo-lot-cost">
        Open IPO calculator →
      </Link>
    </section>
  );
}
