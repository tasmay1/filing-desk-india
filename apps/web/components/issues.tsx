"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Calculator, Columns2, Search, X } from "lucide-react";
import type { Ipo } from "@filing-desk/shared";
import { band, ipoStatus, label, rupees, shortDate } from "@/lib/format";
import { confirmedStep } from "@/lib/milestones";
import { Issuer } from "./identity";
import { Empty } from "./shell-client";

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
    ["Issue size", (i) => rupees(i.issue_size_rupees)],
    ["Fresh issue", (i) => rupees(i.fresh_issue_rupees)],
    ["Offer for sale", (i) => rupees(i.offer_for_sale_rupees)],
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
export function IpoDesk({ ipos }: { ipos: Ipo[] }) {
  const [status, setStatus] = useState(""),
    [segment, setSegment] = useState("All segments"),
    [query, setQuery] = useState(""),
    [chosen, setChosen] = useState<string[]>([]),
    [sort, setSort] = useState("Recent");
  const rows = ipos.filter(
    (i) =>
      (!status || i.status === status) &&
      (segment === "All segments" || segmentName(i) === segment) &&
      i.company_name.toLowerCase().includes(query.toLowerCase().trim()),
  );
  if (sort === "Company")
    rows.sort((a, b) => a.company_name.localeCompare(b.company_name));
  if (sort === "Opening date")
    rows.sort((a, b) =>
      (a.open_date ?? "9999").localeCompare(b.open_date ?? "9999"),
    );
  if (sort === "Lot cost")
    rows.sort(
      (a, b) =>
        (a.lot_size && a.price_high ? a.lot_size * a.price_high : Infinity) -
        (b.lot_size && b.price_high ? b.lot_size * b.price_high : Infinity),
    );
  const reset = () => {
    setStatus("");
    setSegment("All segments");
    setQuery("");
    setSort("Recent");
  };
  return (
    <div className="stack">
      <section className="panel">
        <div
          className="controls status-tabs"
          role="group"
          aria-label="Issue status"
        >
          {[
            "",
            "open",
            "upcoming",
            "closed",
            "allotment_awaited",
            "allotted",
            "listing_upcoming",
            "listed",
          ].map((s) => (
            <button
              className="pill"
              key={s}
              aria-pressed={status === s}
              onClick={() => setStatus(s)}
            >
              {s ? ipoStatus(s) : "All IPOs"}
            </button>
          ))}
        </div>
        <div className="controls">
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
          <label className="finder">
            <Search size={16} />
            <input
              type="search"
              aria-label="Search IPOs"
              placeholder="Search IPOs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <select
            className="control"
            aria-label="Sort IPOs"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {["Recent", "Company", "Opening date", "Lot cost"].map((v) => (
              <option key={v} value={v}>
                Sort by {v.toLowerCase()}
              </option>
            ))}
          </select>
        </div>
        {rows.length ? (
          <div
            className="issues-list"
            role="region"
            aria-label="IPO comparison"
          >
            <div className="issue-row issue-head">
              {[
                "Company",
                "Status",
                "Price band",
                "Lot size",
                "One lot at cap",
                "Issue dates",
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
                    <small>{segmentName(i)}</small>
                  </div>
                </div>
                <span className="tag" data-kind={i.status}>
                  {ipoStatus(i.status)}{i.schedule_tentative ? " · Tentative" : ""}
                </span>
                <span>
                  <small>Price band</small>
                  {band(i.price_low, i.price_high)}
                </span>
                <span>
                  <small>Lot size</small>
                  {i.lot_size ?? "—"}
                </span>
                <span>
                  <small>One lot at cap</small>
                  {investment(i)}
                </span>
                <span>
                  <small>Issue dates</small>
                  {i.open_date && i.close_date
                    ? shortDate(i.open_date) + " – " + shortDate(i.close_date)
                    : "Unconfirmed"}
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
                {rows.length} {rows.length === 1 ? "issue" : "issues"} · Compare
                up to five IPOs
              </p>
              <Link href="/calculators?tool=ipo">
                <Calculator size={15} /> Lot calculator
              </Link>
            </div>
          </div>
        ) : (
          <Empty
            title={ipos.length ? "No matching IPOs" : "IPO data unavailable"}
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
        One lot at cap uses the upper band price. Minimum application quantities
        may differ by issue and investor category. Check the offer document
        before applying.
      </p>
    </div>
  );
}
