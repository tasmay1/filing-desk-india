"use client";

import { companyPath } from "@/lib/companies";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Briefcase, Plus, Trash2, Download } from "lucide-react";
import { csvText } from "@/lib/csv";
import { rupees } from "@/lib/format";
import { TerminalPanel, PanelHead } from "./panel";
import { FinancialTable, type Column } from "./financial-table";
import { StatusBadge } from "./status-badge";
import { useLocalJson, writeLocalValue } from "./use-storage";

type Holding = {
  id: string;
  symbol: string;
  companyName: string;
  sector: string;
  quantity: number;
  buyPrice: number;
  currentPrice: number;
  realisedPnl: number;
  dividends: number;
};

type TxRecord = {
  id: string;
  date: string;
  symbol: string;
  side: "BUY" | "SELL" | "DIVIDEND";
  quantity: number;
  price: number;
};

const HOLDINGS_KEY = "desk-portfolio-holdings-v1";
const TX_KEY = "desk-portfolio-tx-v1";

export function PortfolioTracker({
  availableCompanies,
  demo,
}: {
  availableCompanies: string[];
  demo: boolean;
}) {
  const holdings = useLocalJson<Holding[]>(
    HOLDINGS_KEY,
    [],
    (v): v is Holding[] => Array.isArray(v),
  );
  const txs = useLocalJson<TxRecord[]>(
    TX_KEY,
    [],
    (v): v is TxRecord[] => Array.isArray(v),
  );
  const [symbol, setSymbol] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [sector, setSector] = useState("Other");
  const [quantity, setQuantity] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [currentPrice, setCurrentPrice] = useState("");
  const [realisedPnl, setRealisedPnl] = useState("0");
  const [dividends, setDividends] = useState("0");
  const [error, setError] = useState("");

  function saveState(nextH: Holding[], nextT: TxRecord[]) {
    writeLocalValue(HOLDINGS_KEY, JSON.stringify(nextH));
    writeLocalValue(TX_KEY, JSON.stringify(nextT.slice(0, 200)));
  }

  function addHolding(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const cleanSym = symbol.trim().toUpperCase();
    const qty = Number(quantity);
    const buy = Number(buyPrice);
    const cur = Number(currentPrice);
    const real = Number(realisedPnl || 0);
    const div = Number(dividends || 0);
    if (!cleanSym || !/^[A-Z0-9&._-]{1,24}$/.test(cleanSym)) {
      setError("Enter a valid stock symbol (e.g. TCS, RELIANCE).");
      return;
    }
    if (
      !Number.isFinite(qty) ||
      qty <= 0 ||
      !Number.isFinite(buy) ||
      buy < 0 ||
      !Number.isFinite(cur) ||
      cur < 0
    ) {
      setError("Quantity must be positive and prices must be non-negative.");
      return;
    }
    const item: Holding = {
      id: String(Date.now()),
      symbol: cleanSym,
      companyName: companyName.trim() || cleanSym,
      sector: sector.trim() || "Other",
      quantity: qty,
      buyPrice: buy,
      currentPrice: cur,
      realisedPnl: Number.isFinite(real) ? real : 0,
      dividends: Number.isFinite(div) ? div : 0,
    };
    const tx: TxRecord = {
      id: "tx-" + Date.now(),
      date: new Date().toISOString().slice(0, 10),
      symbol: cleanSym,
      side: "BUY",
      quantity: qty,
      price: buy,
    };
    saveState([item, ...holdings], [tx, ...txs]);
    setSymbol("");
    setCompanyName("");
  }

  function removeHolding(id: string) {
    saveState(
      holdings.filter((h) => h.id !== id),
      txs,
    );
  }

  function exportCsv() {
    const header =
      "Symbol,Company,Sector,Quantity,BuyPrice,CurrentPrice,Invested,CurrentValue,UnrealisedReturn,RealisedReturn,Dividends\n";
    const rows = holdings
      .map((h) => {
        const inv = h.quantity * h.buyPrice;
        const cur = h.quantity * h.currentPrice;
        return [
          csvText(h.symbol),
          csvText(h.companyName),
          csvText(h.sector),
          h.quantity,
          h.buyPrice,
          h.currentPrice,
          inv.toFixed(2),
          cur.toFixed(2),
          (cur - inv).toFixed(2),
          h.realisedPnl.toFixed(2),
          h.dividends.toFixed(2),
        ].join(",");
      })
      .join("\n");
    const url = URL.createObjectURL(
      new Blob([header + rows], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "filing-desk-portfolio.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const summary = useMemo(() => {
    let invested = 0;
    let current = 0;
    let realised = 0;
    let dividendTotal = 0;
    const bySector = new Map<string, number>();

    for (const h of holdings) {
      const inv = h.quantity * h.buyPrice;
      const val = h.quantity * h.currentPrice;
      invested += inv;
      current += val;
      realised += h.realisedPnl;
      dividendTotal += h.dividends;
      bySector.set(h.sector, (bySector.get(h.sector) ?? 0) + val);
    }

    const unrealised = current - invested;
    const maxHoldingVal = holdings.reduce(
      (max, h) => Math.max(max, h.quantity * h.currentPrice),
      0,
    );
    const topConcentration = current > 0 ? (maxHoldingVal / current) * 100 : 0;

    return {
      invested,
      current,
      unrealised,
      realised,
      dividendTotal,
      topConcentration,
      sectors: [...bySector.entries()].sort((a, b) => b[1] - a[1]),
    };
  }, [holdings]);

  const columns: Column<Holding>[] = [
    {
      key: "symbol",
      label: "Holding",
      sortValue: (h) => h.symbol,
      render: (h) => (
        <div>
          <strong>{h.symbol}</strong>
          <div className="muted" style={{ fontSize: 11 }}>
            {h.companyName} · {h.sector}
          </div>
        </div>
      ),
    },
    {
      key: "qty",
      label: "Qty",
      align: "right",
      sortValue: (h) => h.quantity,
      render: (h) => h.quantity.toLocaleString("en-IN"),
    },
    {
      key: "buy",
      label: "Avg Buy",
      align: "right",
      sortValue: (h) => h.buyPrice,
      render: (h) => rupees(h.buyPrice),
    },
    {
      key: "cur",
      label: "Current",
      align: "right",
      sortValue: (h) => h.currentPrice,
      render: (h) => rupees(h.currentPrice),
    },
    {
      key: "val",
      label: "Value",
      align: "right",
      sortValue: (h) => h.quantity * h.currentPrice,
      render: (h) => rupees(h.quantity * h.currentPrice),
    },
    {
      key: "pnl",
      label: "Unrealised P&L",
      align: "right",
      sortValue: (h) => h.quantity * (h.currentPrice - h.buyPrice),
      render: (h) => {
        const pnl = h.quantity * (h.currentPrice - h.buyPrice);
        return (
          <span
            style={{
              color: pnl >= 0 ? "var(--market-up)" : "var(--market-down)",
              fontWeight: 700,
            }}
          >
            {pnl >= 0 ? "+" : ""}
            {rupees(pnl)}
          </span>
        );
      },
    },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (h) => (
        <button
          type="button"
          className="icon-button"
          aria-label={`Remove ${h.symbol}`}
          onClick={() => removeHolding(h.id)}
        >
          <Trash2 size={14} />
        </button>
      ),
    },
  ];

  return (
    <div className="stack">
      <div className="metrics">
        <article>
          <small>Invested Amount</small>
          <strong>{rupees(summary.invested)}</strong>
        </article>
        <article>
          <small>Current Value</small>
          <strong>{rupees(summary.current)}</strong>
        </article>
        <article>
          <small>Unrealised Return</small>
          <strong
            style={{
              color:
                summary.unrealised >= 0
                  ? "var(--market-up)"
                  : "var(--market-down)",
            }}
          >
            {summary.unrealised >= 0 ? "+" : ""}
            {rupees(summary.unrealised)}
          </strong>
        </article>
        <article>
          <small>Realised + Dividends</small>
          <strong>{rupees(summary.realised + summary.dividendTotal)}</strong>
        </article>
      </div>

      <div className="two-columns" style={{ marginTop: 0 }}>
        <TerminalPanel ariaLabel="Add manual holding">
          <PanelHead
            title="Add Manual Holding"
            icon={<Briefcase size={15} />}
            badge={
              <StatusBadge
                tone={demo ? "demo" : "neutral"}
                label="Local browser storage"
              />
            }
          />
          <div className="fd-panel-body">
            <form onSubmit={addHolding} className="form">
              <div className="two-columns" style={{ marginTop: 0, gap: 12 }}>
                <label>
                  Stock Symbol
                  <input
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value)}
                    placeholder="e.g. RELIANCE"
                    required
                  />
                </label>
                <label>
                  Company Name
                  <input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Reliance Industries"
                  />
                </label>
                <label>
                  Sector
                  <select
                    value={sector}
                    onChange={(e) => setSector(e.target.value)}
                  >
                    {[
                      "Financials",
                      "Information Technology",
                      "Energy",
                      "Healthcare",
                      "Industrials",
                      "Consumer",
                      "Materials",
                      "Utilities",
                      "Other",
                    ].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Quantity
                  <input
                    type="number"
                    min="0.0001"
                    step="any"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Avg Purchase Price (₹)
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={buyPrice}
                    onChange={(e) => setBuyPrice(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Current Reference Price (₹)
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={currentPrice}
                    onChange={(e) => setCurrentPrice(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Realised P&amp;L (₹)
                  <input
                    type="number"
                    step="any"
                    value={realisedPnl}
                    onChange={(e) => setRealisedPnl(e.target.value)}
                  />
                </label>
                <label>
                  Dividend Income (₹)
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={dividends}
                    onChange={(e) => setDividends(e.target.value)}
                  />
                </label>
              </div>
              {error && (
                <p role="alert" style={{ color: "var(--market-down)", margin: 0 }}>
                  {error}
                </p>
              )}
              <button type="submit" className="button primary">
                <Plus size={14} /> Add Holding
              </button>
            </form>
          </div>
        </TerminalPanel>

        <TerminalPanel ariaLabel="Sector allocation and concentration">
          <PanelHead
            title="Sector Allocation & Concentration"
            badge={
              <StatusBadge
                tone={summary.topConcentration > 35 ? "warning" : "confirmed"}
                label={`Top weight: ${summary.topConcentration.toFixed(1)}%`}
              />
            }
          />
          <div className="fd-panel-body">
            {summary.sectors.length ? (
              <div className="stack" style={{ gap: 10 }}>
                {summary.sectors.map(([sec, val]) => {
                  const pct =
                    summary.current > 0 ? (val / summary.current) * 100 : 0;
                  return (
                    <div key={sec}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 12.5,
                          marginBottom: 4,
                        }}
                      >
                        <strong>{sec}</strong>
                        <span>
                          {rupees(val)} ({pct.toFixed(1)}%)
                        </span>
                      </div>
                      <div
                        style={{
                          height: 6,
                          borderRadius: 999,
                          background: "var(--bg-secondary)",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${Math.min(100, pct)}%`,
                            height: "100%",
                            background: "var(--accent-primary)",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="muted" style={{ margin: 0 }}>
                Add holdings to view sector allocation and concentration metrics.
              </p>
            )}
            {availableCompanies.length > 0 && (
              <div style={{ marginTop: 18 }}>
                <strong style={{ fontSize: 12, display: "block", marginBottom: 6 }}>
                  Covered issuers on Filing Desk
                </strong>
                <div className="pills">
                  {availableCompanies.slice(0, 6).map((c) => (
                    <Link
                      key={c}
                      href={companyPath(c)}
                      className="pill"
                    >
                      {c}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </TerminalPanel>
      </div>

      <TerminalPanel ariaLabel="Holdings table">
        <PanelHead
          title={`Holdings (${holdings.length})`}
          meta={
            holdings.length ? (
              <button type="button" className="fd-trust-btn" onClick={exportCsv}>
                <Download size={12} /> Export CSV
              </button>
            ) : undefined
          }
        />
        {holdings.length ? (
          <FinancialTable
            rows={holdings}
            columns={columns}
            rowKey={(h) => h.id}
            caption="Manual portfolio holdings"
          />
        ) : (
          <div className="fd-panel-body muted">
            No holdings recorded yet. Enter holdings manually above; data remains private in this browser until backend portfolio persistence is integrated by Codex.
          </div>
        )}
      </TerminalPanel>

      {txs.length > 0 && (
        <TerminalPanel ariaLabel="Recent transactions">
          <PanelHead title="Transaction Log" />
          <ul className="fd-feed-list">
            {txs.slice(0, 10).map((t) => (
              <li key={t.id} className="fd-feed-item">
                <div className="fd-feed-main">
                  <span className="fd-feed-title">
                    {t.side} {t.quantity} {t.symbol} @ {rupees(t.price)}
                  </span>
                  <span className="fd-feed-sub">{t.date}</span>
                </div>
              </li>
            ))}
          </ul>
        </TerminalPanel>
      )}
    </div>
  );
}
