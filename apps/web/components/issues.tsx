"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Calculator, Columns2, Search, X } from "lucide-react";
import type { Ipo } from "@filing-desk/shared";
import { band, ipoStatus, label, rupees, shortDate } from "@/lib/format";
import { confirmedStep } from "@/lib/milestones";
import { Issuer } from "./identity";
import { Empty } from "./shell-client";
import { crore, issueWindow, num } from "@/lib/ipo-format";

const investment = (i: Ipo) =>
  i.price_high && i.lot_size ? rupees(i.price_high * i.lot_size) : "—";
const segmentName = (i: Ipo) => (i.segment === "sme" ? "SME" : "Mainboard");
function latestFinancialMetric(ipo: Ipo, key: string): string {
  const bucket = ipo.financials?.[key];
  if (!bucket || typeof bucket !== "object") return "—";
  const entries = Object.entries(bucket as Record<string, unknown>);
  const last = entries.at(-1);
  return last ? `${last[0]}: ₹${String(last[1])} Cr` : "—";
}

function Compare({ items, clear }: { items: Ipo[]; clear: () => void }) {
  const facts: [string, (i: Ipo) => string][] = [
    ["Segment", segmentName],
    ["Status", (i) => ipoStatus(i.status)],
    ["Exchange", (i) => i.exchange || "—"],
    ["Price band", (i) => band(i.price_low, i.price_high)],
    ["Shares per lot", (i) => String(i.lot_size ?? "—")],
    ["One lot at cap", investment],
    [
      "Minimum at cap",
      (i) =>
        i.minimum_lots && i.price_high && i.lot_size
          ? rupees(i.minimum_lots * i.price_high * i.lot_size)
          : "—",
    ],
    ["Issue size", (i) => crore(i.issue_size_rupees)],
    ["Fresh issue", (i) => crore(i.fresh_issue_rupees)],
    ["Offer for sale", (i) => crore(i.offer_for_sale_rupees)],
    ["Latest revenue", (i) => latestFinancialMetric(i, "revenue_crore")],
    ["Latest profit", (i) => latestFinancialMetric(i, "profit_crore")],
    ["Latest debt", (i) => latestFinancialMetric(i, "debt_crore")],
    ["Disclosed risks", (i) => (i.risks?.length ? `${i.risks.length} noted` : "—")],
    ...(
      ["open_date", "close_date", "allotment_date", "listing_date"] as const
    ).map(
      (k) =>
        [label(k), (i: Ipo) => (i[k] ? shortDate(i[k], true) + (confirmedStep(i, k === "listing_date" ? "Listing" : k === "allotment_date" ? "Allotment" : "Window") ? "" : " · Tentative") : "—")] as [
          string,
          (i: Ipo) => string,
        ],
    ),
  ];
  return (
    <section className="panel comparison" id="comparison">
      <div className="panel-head">
        <h2>
          <Columns2 size={19} />
          Compare IPOs
        </h2>
        <button onClick={clear} className="button">
          <X size={15} />
          Clear
        </button>
      </div>
      {items.length < 2 ? (
        <p className="notice">
          Select one or two more issues to compare with {items[0].company_name}.
        </p>
      ) : (
        <>
          <div
            className="table-scroll"
            tabIndex={0}
            role="region"
            aria-label="Selected IPOs"
          >
            <table className="table">
              <thead>
                <tr>
                  <th>Issue details</th>
                  {items.map((i) => (
                    <th key={i.id}>{i.company_name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {facts.map(([k, read]) => (
                  <tr key={k}>
                    <td>{k}</td>
                    {items.map((i) => (
                      <td key={i.id}>{read(i)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
const TABS = [
  ["open", "Open"],
  ["upcoming", "Upcoming"],
  ["closed", "Closed"],
  ["all", "All"],
] as const;
type Tab = (typeof TABS)[number][0];
const tabOf = (i: Ipo): Tab =>
  i.status === "open" ? "open" : i.status === "upcoming" ? "upcoming" : "closed";
function listing(i: Ipo) {
  if (!i.listing_date) return "—";
  const d = shortDate(i.listing_date);
  if (i.status === "listed") return "Listed " + d;
  return d + (i.schedule_tentative ? " (tentative)" : "");
}
const minInvestment = (i: Ipo) => {
  const p = num(i.price_high), l = num(i.lot_size);
  return p && l ? rupees(p * l * (num(i.minimum_lots) ?? 1)) : "—";
};
export function IpoDesk({ ipos }: { ipos: Ipo[] }) {
  const counts = {
    open: ipos.filter((i) => tabOf(i) === "open").length,
    upcoming: ipos.filter((i) => tabOf(i) === "upcoming").length,
    closed: ipos.filter((i) => tabOf(i) === "closed").length,
    all: ipos.length,
  };
  const [tab, setTab] = useState<Tab>(
    counts.open ? "open" : counts.upcoming ? "upcoming" : "all",
  ),
    [segment, setSegment] = useState("All segments"),
    [query, setQuery] = useState(""),
    [chosen, setChosen] = useState<string[]>([]);
  const q = query.toLowerCase().trim();
  // A search looks across every tab so a company is never hidden by the tab.
  const rows = ipos.filter(
    (i) =>
      (q ? i.company_name.toLowerCase().includes(q) : tab === "all" || tabOf(i) === tab) &&
      (segment === "All segments" || segmentName(i) === segment),
  );
  const key = (i: Ipo) =>
    tab === "closed" || (tab === "all" && tabOf(i) === "closed")
      ? -Date.parse(i.listing_date ?? i.close_date ?? "1970-01-01")
      : Date.parse((tab === "open" ? i.close_date : i.open_date) ?? "9999-12-31");
  rows.sort((a, b) => key(a) - key(b) || a.company_name.localeCompare(b.company_name));
  const reset = () => {
    setSegment("All segments");
    setQuery("");
    setTab("all");
  };
  return (
    <div className="stack">
      <section className="panel">
        <div className="controls status-tabs" role="group" aria-label="Issue status">
          {TABS.map(([t, name]) => (
            <button
              className="pill"
              key={t}
              aria-pressed={!q && tab === t}
              onClick={() => {
                setTab(t);
                setQuery("");
              }}
            >
              {name} <span className="tab-count">{counts[t]}</span>
            </button>
          ))}
        </div>
        <div className="controls">
          <label className="finder">
            <Search size={16} />
            <input
              type="search"
              aria-label="Search IPOs"
              placeholder="Search company"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="pills" role="group" aria-label="IPO segment">
            {["All segments", "Mainboard", "SME"].map((s) => (
              <button
                className="pill"
                key={s}
                aria-pressed={segment === s}
                onClick={() => setSegment(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        {rows.length ? (
          <div className="issues-list ipo-table" role="region" aria-label="IPO list">
            <div className="issue-row issue-head">
              {[
                "Company",
                "Price band",
                "Lot",
                "Min. investment",
                "Issue size",
                "Dates",
                "Listing",
                "Compare",
              ].map((v) => (
                <span key={v}>{v}</span>
              ))}
            </div>
            {rows.map((i) => (
              <article key={i.id} className="issue-row">
                <div className="company-row">
                  <Issuer name={i.company_name} />
                  <div>
                    <Link href={"/ipos/" + i.slug}>
                      {i.company_name}
                      <ArrowUpRight size={14} />
                    </Link>
                    <small>
                      {segmentName(i)}
                      {(q || tab === "all" || tab === "closed") && (
                        <span className="tag" data-kind={i.status}>
                          {ipoStatus(i.status)}
                        </span>
                      )}
                    </small>
                  </div>
                </div>
                <span>
                  <small>Price band</small>
                  {band(num(i.price_low), num(i.price_high))}
                </span>
                <span>
                  <small>Lot</small>
                  {i.lot_size ? num(i.lot_size)!.toLocaleString("en-IN") + " sh" : "—"}
                </span>
                <span>
                  <small>Min. investment</small>
                  {minInvestment(i)}
                </span>
                <span>
                  <small>Issue size</small>
                  {crore(i.issue_size_rupees)}
                </span>
                <span>
                  <small>Dates</small>
                  {issueWindow(i.open_date, i.close_date)}
                  {i.schedule_tentative && i.status === "upcoming" ? " (tentative)" : ""}
                </span>
                <span>
                  <small>Listing</small>
                  {listing(i)}
                </span>
                <label>
                  <input
                    type="checkbox"
                    aria-label={"Compare " + i.company_name}
                    disabled={!chosen.includes(i.id) && chosen.length === 5}
                    checked={chosen.includes(i.id)}
                    onChange={(e) =>
                      setChosen(
                        e.target.checked
                          ? [...chosen, i.id]
                          : chosen.filter((id) => id !== i.id),
                      )
                    }
                  />
                  <small>Compare</small>
                </label>
              </article>
            ))}
            <div className="issue-hint">
              <p>
                {rows.length} {rows.length === 1 ? "IPO" : "IPOs"}
                {q ? " matching your search" : ""} · Tick up to five to compare
              </p>
              <Link href="/calculators/ipo-lot-cost">
                <Calculator size={15} /> Lot calculator
              </Link>
            </div>
          </div>
        ) : (
          <Empty
            title={!ipos.length ? "IPO data unavailable" : q || segment !== "All segments" ? "No matching IPOs" : "No " + tab + " IPOs right now"}
          >
            {ipos.length ? (
              <button onClick={reset} className="button">
                Reset filters
              </button>
            ) : (
              <p>No verified offers are currently available.</p>
            )}
          </Empty>
        )}
      </section>
      {chosen.length > 0 && (
        <>
          <Compare
            items={ipos.filter((i) => chosen.includes(i.id))}
            clear={() => setChosen([])}
          />
          <div className="fd-sticky-compare" role="region" aria-label="Sticky comparison tray">
            <div className="width fd-sticky-compare-inner">
              <div className="fd-sticky-compare-list">
                <strong>Comparing ({chosen.length}/5):</strong>
                {ipos
                  .filter((i) => chosen.includes(i.id))
                  .map((i) => (
                    <button
                      key={i.id}
                      type="button"
                      className="pill"
                      onClick={() =>
                        setChosen((prev) => prev.filter((id) => id !== i.id))
                      }
                    >
                      {i.company_name} ×
                    </button>
                  ))}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <a href="#comparison" className="button primary">
                  View table
                </a>
                <button
                  type="button"
                  className="button"
                  onClick={() => setChosen([])}
                >
                  Clear all
                </button>
              </div>
            </div>
          </div>
        </>
      )}
      <p className="muted">
        Min. investment is one application at the upper end of the price band. Minimum application quantities
        may differ by issue and investor category. Check the offer document
        before applying.
      </p>
    </div>
  );
}
