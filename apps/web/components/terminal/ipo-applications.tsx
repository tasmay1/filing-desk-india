"use client";

import { useState } from "react";
import { Plus, Trash2, Wallet } from "lucide-react";
import { rupees } from "@/lib/format";
import { TerminalPanel, PanelHead } from "./panel";
import { StatusBadge } from "./status-badge";
import { useLocalJson, writeLocalValue } from "./use-storage";

type ApplicationEntry = {
  id: string;
  company: string;
  lots: number;
  lotSize: number;
  pricePerShare: number;
  status: "Applied" | "Allotted" | "Not Allotted" | "Listed";
  listingPrice?: number;
};

const STORAGE_KEY = "desk-ipo-applications";

export function MyIpoApplications({
  ipoNames,
  demo,
}: {
  ipoNames: string[];
  demo: boolean;
}) {
  const entries = useLocalJson<ApplicationEntry[]>(
    STORAGE_KEY,
    [],
    (v): v is ApplicationEntry[] => Array.isArray(v),
  );
  const [company, setCompany] = useState("");
  const [lots, setLots] = useState("1");
  const [lotSize, setLotSize] = useState("");
  const [pricePerShare, setPricePerShare] = useState("");
  const [status, setStatus] = useState<ApplicationEntry["status"]>("Applied");
  const [listingPrice, setListingPrice] = useState("");
  const [error, setError] = useState("");

  function addEntry(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const l = Number(lots);
    const sz = Number(lotSize);
    const p = Number(pricePerShare);
    const lp = listingPrice.trim() ? Number(listingPrice) : undefined;
    if (!company.trim()) {
      setError("Enter an IPO company name.");
      return;
    }
    if (!Number.isInteger(l) || l < 1 || !Number.isInteger(sz) || sz < 1 || !Number.isFinite(p) || p <= 0) {
      setError("Enter whole lots, whole shares per lot, and a positive offer price.");
      return;
    }
    if (lp !== undefined && (!Number.isFinite(lp) || lp <= 0)) {
      setError("Listing price must be positive if supplied.");
      return;
    }
    const next: ApplicationEntry[] = [
      {
        id: String(Date.now()),
        company: company.trim(),
        lots: l,
        lotSize: sz,
        pricePerShare: p,
        status,
        listingPrice: lp,
      },
      ...entries,
    ].slice(0, 50);
    writeLocalValue(STORAGE_KEY, JSON.stringify(next));
    setCompany("");
    setLotSize("");
    setPricePerShare("");
    setLots("1");
    setStatus("Applied");
    setListingPrice("");
  }

  function removeEntry(id: string) {
    writeLocalValue(
      STORAGE_KEY,
      JSON.stringify(entries.filter((x) => x.id !== id)),
    );
  }

  function updateStatus(id: string, nextStatus: ApplicationEntry["status"]) {
    writeLocalValue(
      STORAGE_KEY,
      JSON.stringify(
        entries.map((x) => (x.id === id ? { ...x, status: nextStatus } : x)),
      ),
    );
  }

  const totalApplied = entries.reduce(
    (sum, x) => sum + x.lots * x.lotSize * x.pricePerShare,
    0,
  );

  return (
    <TerminalPanel ariaLabel="My IPO Applications">
      <PanelHead
        title="My IPO Applications"
        icon={<Wallet size={15} />}
        badge={
          <StatusBadge
            tone={demo ? "demo" : "neutral"}
            label={`${entries.length} tracked · ${rupees(totalApplied)}`}
          />
        }
      />
      <div className="fd-panel-body">
        <p className="muted" style={{ marginTop: 0, marginBottom: 12 }}>
          Manually track lots, invested amounts, allotment status, and listing returns in this browser. Never enter PAN, bank, UPI, or broker credentials.
        </p>
        <form onSubmit={addEntry} className="controls" style={{ padding: 0, border: 0, marginBottom: 14 }}>
          <input
            className="control"
            placeholder="IPO company name"
            aria-label="IPO company name"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            list="fd-ipo-names"
            style={{ flex: "1 1 180px" }}
          />
          <datalist id="fd-ipo-names">
            {ipoNames.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
          <input
            className="control"
            type="number"
            min="1"
            step="1"
            aria-label="Lots applied"
            placeholder="Lots"
            value={lots}
            onChange={(e) => setLots(e.target.value)}
            style={{ width: 84 }}
          />
          <input
            className="control"
            type="number"
            min="1"
            step="1"
            aria-label="Shares per lot"
            placeholder="Lot size"
            value={lotSize}
            onChange={(e) => setLotSize(e.target.value)}
            style={{ width: 96 }}
          />
          <input
            className="control"
            type="number"
            min="1"
            step="any"
            aria-label="Offer price per share"
            placeholder="Offer ₹"
            value={pricePerShare}
            onChange={(e) => setPricePerShare(e.target.value)}
            style={{ width: 100 }}
          />
          <select
            className="control"
            aria-label="Application status"
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as ApplicationEntry["status"])
            }
          >
            {(["Applied", "Allotted", "Not Allotted", "Listed"] as const).map(
              (s) => (
                <option key={s}>{s}</option>
              ),
            )}
          </select>
          <input
            className="control"
            type="number"
            min="0"
            step="any"
            aria-label="Listing price (optional)"
            placeholder="Listing ₹ (opt)"
            value={listingPrice}
            onChange={(e) => setListingPrice(e.target.value)}
            style={{ width: 118 }}
          />
          <button type="submit" className="button primary">
            <Plus size={14} /> Track
          </button>
        </form>
        {error && (
          <p role="alert" style={{ color: "var(--market-down)", fontSize: 12 }}>
            {error}
          </p>
        )}

        {entries.length > 0 && (
          <div className="table-scroll">
            <table className="table fd-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Lots × Size</th>
                  <th>Invested</th>
                  <th>Status</th>
                  <th>Listing Return</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => {
                  const invested = entry.lots * entry.lotSize * entry.pricePerShare;
                  const retPct =
                    entry.listingPrice && entry.pricePerShare > 0
                      ? ((entry.listingPrice - entry.pricePerShare) /
                          entry.pricePerShare) *
                        100
                      : null;
                  return (
                    <tr key={entry.id}>
                      <td>
                        <strong>{entry.company}</strong>
                      </td>
                      <td>
                        {entry.lots} × {entry.lotSize} @ {rupees(entry.pricePerShare)}
                      </td>
                      <td>{rupees(invested)}</td>
                      <td>
                        <select
                          className="control"
                          aria-label={`Update status for ${entry.company}`}
                          value={entry.status}
                          onChange={(e) =>
                            updateStatus(
                              entry.id,
                              e.target.value as ApplicationEntry["status"],
                            )
                          }
                          style={{ padding: "4px 8px", minHeight: 28 }}
                        >
                          {(
                            [
                              "Applied",
                              "Allotted",
                              "Not Allotted",
                              "Listed",
                            ] as const
                          ).map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        {retPct !== null ? (
                          <span
                            style={{
                              color:
                                retPct >= 0
                                  ? "var(--market-up)"
                                  : "var(--market-down)",
                              fontWeight: 700,
                            }}
                          >
                            {retPct >= 0 ? "+" : ""}
                            {retPct.toFixed(2)}%
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Delete ${entry.company} application`}
                          onClick={() => removeEntry(entry.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </TerminalPanel>
  );
}
