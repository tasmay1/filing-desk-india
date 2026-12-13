import Link from "next/link";
import type { Ipo, Subscription } from "@filing-desk/shared";

type Row = Subscription & { ipo?: Pick<Ipo, "slug" | "company_name" | "segment" | "status" | "open_date">; is_delayed?: boolean };
const multiple = (v: number | null | undefined) => v == null ? "—" : `${Number(v).toFixed(2)}×`;
const count = (v: number | null | undefined) => v == null ? "—" : Number(v).toLocaleString("en-IN");
const displayTime = (iso: string) => new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
}).format(new Date(iso)) + " IST";

export function IpoSubscriptionDashboard({ ipos, rows, history, enabled, segment, status }: {
  ipos: Ipo[];
  rows: Row[];
  history: Row[];
  enabled: boolean;
  segment: string;
  status: string;
}) {
  const filtered = ipos.filter((i) => {
    if (segment !== "all" && i.segment !== segment) return false;
    if (status === "open") return i.status === "open" || i.status === "closing";
    if (status === "closed") return !["open", "closing", "upcoming", "listed"].includes(i.status);
    return status === "all" || i.status === status;
  });
  const visible = new Set(filtered.map(i => i.id));
  rows = rows.filter(row => visible.has(row.ipo_id));
  history = history.filter(row => visible.has(row.ipo_id));
  const latest = new Map<string, Row>();
  for (const row of rows) if (row.ipo_id && !latest.has(row.ipo_id)) latest.set(row.ipo_id, row);
  const ranked = [...latest.values()].filter((r) => r.total_multiple != null).sort((a, b) => Number(b.total_multiple) - Number(a.total_multiple));
  return <div className="stack">
    <section className="panel pad">
      <div className="panel-head"><div><h2>IPO subscription dashboard</h2><p className="note">Snapshots are displayed only after source permissions authorize public redistribution. No estimates are generated.</p></div></div>
      <form method="get" className="actions" aria-label="Filter IPO subscriptions">
        <label>Board <select name="segment" defaultValue={segment}><option value="all">All boards</option><option value="mainboard">Mainboard</option><option value="sme">SME</option></select></label>
        <label>Issue status <select name="status" defaultValue={status}><option value="all">All statuses</option><option value="open">Open</option><option value="upcoming">Upcoming</option><option value="closed">Closed</option><option value="listed">Listed</option></select></label>
        <button className="button" type="submit">Apply</button>
      </form>
      {!enabled && <p className="notice" role="status">Subscription figures are unavailable: public redistribution permission has not been approved. Admin observations remain private. Check official exchange links below.</p>}
      {enabled && rows.length === 0 && <p className="notice" role="status">No verified public subscription snapshots are available right now.</p>}
      <div className="table-scroll"><table className="table">
        <thead><tr><th>IPO</th><th>Board</th><th>Status</th><th>Total</th><th>QIB</th><th>NII</th><th>Retail / individual</th><th>Last updated</th></tr></thead>
          <tbody>{filtered.map((ipo) => {
          const row = latest.get(ipo.id);
          const stale = row?.is_delayed;
          return <tr key={ipo.id}><td><Link href={`/ipos/${ipo.slug}`}>{ipo.company_name}</Link></td><td>{ipo.segment === "sme" ? "SME" : "Mainboard"}</td><td>{ipo.status}</td><td>{row?.lower_bound_multiple != null ? "≥ " + multiple(row.lower_bound_multiple) : multiple(row?.total_multiple)}</td><td>{multiple(row?.qib_multiple)}</td><td>{multiple(row?.nii_multiple)}</td><td>{multiple(row?.retail_multiple)}</td><td>{row ? <>{displayTime(row.observed_at)}{row.is_final ? " · Final" : stale ? " · Delayed" : ""}{row.verified_at && <><br/><small>Verified {displayTime(row.verified_at)}</small></>}{row.source_url && <><br/><a href={row.source_url} target="_blank" rel="noopener noreferrer">ipos.markets ↗</a></>}</> : enabled ? "Unavailable" : "Permission pending"}</td></tr>;
        })}</tbody>
      </table></div>
    </section>
    {enabled && ranked.length > 0 && <section className="panel pad"><h2>Most subscribed</h2><ol>{ranked.slice(0, 10).map((r) => <li key={r.id}><Link href={`/ipos/${r.ipo?.slug ?? ""}`}>{r.ipo?.company_name ?? "IPO"}</Link> — {multiple(r.total_multiple)}</li>)}</ol></section>}
    {enabled && rows.length > 0 && <section className="panel pad"><h2>Latest category breakdown</h2><div className="table-scroll"><table className="table"><thead><tr><th>IPO</th><th>sHNI</th><th>bHNI</th><th>Employee</th><th>Shareholder</th><th>Shares offered</th><th>Shares bid</th><th>Applications</th></tr></thead><tbody>{[...latest.values()].map((r) => <tr key={r.id}><td>{r.ipo?.company_name ?? "IPO"}</td><td>{multiple(r.small_hni_multiple)}</td><td>{multiple(r.big_hni_multiple)}</td><td>{multiple(r.employee_multiple)}</td><td>{multiple(r.shareholder_multiple)}</td><td>{count(r.shares_offered)}</td><td>{count(r.shares_bid)}</td><td>{count(r.applications)}</td></tr>)}</tbody></table></div>
      <p className="note">Source: ipos.markets. Figures marked ≥ are lower bounds; exact totals are shown only when the provider supplies them.</p>
    </section>}
    {enabled && history.length > 0 && <section className="panel pad"><h2>Subscription snapshots and bidding-day trend</h2><p className="note">Each row is a source-backed observation; the latest value per day gives the Day 1/2/3 comparison. Historic observations are retained as submitted.</p><div className="table-scroll"><table className="table"><thead><tr><th>IPO</th><th>Bidding day</th><th>Observed (IST)</th><th>Total</th><th>QIB</th><th>NII</th><th>Retail / individual</th><th>Source</th></tr></thead><tbody>{history.map((r) => {
        const start = r.ipo?.open_date ? Date.parse(`${r.ipo.open_date}T00:00:00+05:30`) : NaN;
        const day = Number.isFinite(start) ? Math.floor((Date.parse(r.observed_at) - start) / 86400000) + 1 : null;
        return <tr key={r.id}><td><Link href={`/ipos/${r.ipo?.slug ?? ""}`}>{r.ipo?.company_name ?? "IPO"}</Link></td><td>{day && day > 0 ? `Day ${day}` : "—"}{r.is_final ? " · Final" : ""}</td><td>{displayTime(r.observed_at)}</td><td>{r.lower_bound_multiple != null ? "≥ " + multiple(r.lower_bound_multiple) : multiple(r.total_multiple)}</td><td>{multiple(r.qib_multiple)}</td><td>{multiple(r.nii_multiple)}</td><td>{multiple(r.retail_multiple)}</td><td>{r.source_url ? <a href={r.source_url} target="_blank" rel="noopener noreferrer">Original ↗</a> : "—"}</td></tr>;
      })}</tbody></table></div></section>}
    <section className="panel pad"><h2>Official exchange references</h2><p>Subscription status may be checked through official exchange pages. The website does not collect or republish exchange data until permission is confirmed.</p><div className="actions"><a href="https://www.nseindia.com/market-data/issue-information" target="_blank" rel="noopener noreferrer">NSE issue information ↗</a><a href="https://www.bseindia.com/markets/MarketInfo/DispNewNoticesCirculars.aspx?page=20220826-47" target="_blank" rel="noopener noreferrer">BSE public issues ↗</a><a href="https://ipos.markets/api-docs" target="_blank" rel="noopener noreferrer">ipos.markets API documentation ↗</a></div></section>
  </div>;
}
