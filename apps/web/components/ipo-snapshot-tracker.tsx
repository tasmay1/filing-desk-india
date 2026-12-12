"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CalendarDays, Search } from "lucide-react";
import { Issuer } from "./identity";
import { snapshotEntries, snapshotHref, snapshotStatus, snapshotSegment, snapshotExtra, snapshotCost } from "@/lib/ipo-snapshot";

const statuses = ["All", "Open", "Upcoming", "Closed", "Listed"] as const;
const segments = ["All segments", "Mainboard", "SME"] as const;

export function SnapshotTracker() {
  const [status, setStatus] = useState<(typeof statuses)[number]>("All");
  const [segment, setSegment] = useState<(typeof segments)[number]>("All segments");
  const [query, setQuery] = useState("");
  const rows = snapshotEntries.filter(entry =>
    (status === "All" || snapshotStatus(entry) === status) &&
    (segment === "All segments" || snapshotSegment(entry) === segment) &&
    entry.company.toLowerCase().includes(query.trim().toLowerCase())
  );
  const groups = statuses.slice(1).filter(s => status === "All" || s === status);
  return (
    <div className="stack">
      <section className="panel pad">
        <div className="panel-head">
          <h2>IPO dashboard</h2>
          <Link className="link" href="/calendar"><CalendarDays size={15} /> Calendar</Link>
        </div>
        <p className="note">Editorial reference • 13 Dec 2026 IST. Not a live feed. Offer terms are reported, not officially verified; confirm before applying.</p>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,120px),1fr))",gap:10,margin:"16px 0"}}>
          {statuses.map(s => (
            <button key={s} type="button" className="pill" aria-pressed={status === s} onClick={() => setStatus(s)} style={{padding:"12px",display:"grid",gap:5,textAlign:"center",whiteSpace:"normal"}}>
              <strong style={{fontSize:"1.45rem"}}>{s === "All" ? snapshotEntries.length : snapshotEntries.filter(i => snapshotStatus(i) === s).length}</strong>
              <span>{s === "All" ? "All IPOs" : s}</span>
            </button>
          ))}
        </div>
        <div className="controls">
          <div className="pills" role="group" aria-label="IPO segment">
            {segments.map(s => <button key={s} type="button" className="pill" aria-pressed={segment === s} onClick={() => setSegment(s)}>{s}</button>)}
          </div>
          <label style={{display:"flex",gap:8,alignItems:"center",flex:"1 1 220px"}}>
            <Search size={17} />
            <input aria-label="Search IPO by company" placeholder="Search company…" value={query} onChange={e => setQuery(e.target.value)} style={{width:"100%",padding:10,border:"1px solid currentColor",borderRadius:8,background:"transparent",color:"inherit"}} />
          </label>
        </div>
      </section>
      {groups.map(s => {
        const items = rows.filter(entry => snapshotStatus(entry) === s);
        if (!items.length) return null;
        return (
          <section key={s} aria-label={s + " IPOs"}>
            <div className="panel-head"><h2>{s === "Listed" ? "Recently listed" : s === "Open" ? "Open issues" : s + " IPOs"} · {items.length}</h2></div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,300px),1fr))",gap:16}}>
              {items.map(entry => {
                const [window, price, lot, listing] = entry.details;
                const extra = snapshotExtra(entry);
                const href = snapshotHref(entry.company);
                const facts = [
                  ["Price band", price], ["Shares per lot", lot],
                  ["One lot at upper price", snapshotCost(entry)], ["Issue size", extra.issueSize ?? "Not confirmed"],
                  ["Allotment", extra.allotment ?? "Not confirmed"], ["Listing (reported)", listing],
                ];
                return (
                  <article className="panel pad" key={entry.slug} style={{display:"flex",flexDirection:"column",gap:12}}>
                    <Link href={href} style={{display:"flex",alignItems:"center",gap:10,textDecoration:"none",color:"inherit"}}>
                      <Issuer name={entry.company} />
                      <span style={{flex:1}}><strong>{entry.company}</strong><br/><small>{snapshotSegment(entry)} · {window} 2026</small></span>
                      <span className="tag" data-kind={s.toLowerCase()}>{s}</span>
                    </Link>
                    <dl className="facts" style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:10,margin:0}}>
                      {facts.map(([label,value]) => <div key={label} style={{minWidth:0,padding:"6px 0"}}><dt style={{fontSize:12,opacity:.8}}>{label}</dt><dd style={{margin:0,fontWeight:600}}>{value === "—" ? "Not confirmed" : value}</dd></div>)}
                    </dl>
                    <small className="note">Subscription: verified feed unavailable</small>
                    <div className="actions" style={{marginTop:"auto"}}>
                      <Link className="button" href={href}>View IPO details <ArrowRight size={14}/></Link>
                      <a className="link" href={`https://www.sebi.gov.in/filings/public-issues/${entry.path}`} target="_blank" rel="noopener noreferrer">Offer document ↗</a>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
      {!rows.length && <div className="panel pad"><p>No IPOs match these filters.</p><button type="button" className="button" onClick={() => {setStatus("All");setSegment("All segments");setQuery("");}}>Clear filters</button></div>}
      <section className="panel pad">
        <h2>Subscription and allotment</h2>
        <p>Live category-wise bids and allotment results will be displayed only when an authorized, verified feed is available. Use the official links for current information.</p>
        <div className="actions">
          <a href="https://www.nseindia.com/market-data/issue-information" target="_blank" rel="noopener noreferrer">NSE issue information ↗</a>
          <a href="https://www.bseindia.com/investors/appli_check.aspx" target="_blank" rel="noopener noreferrer">BSE application status ↗</a>
          <a href="https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=3&ssid=15" target="_blank" rel="noopener noreferrer">SEBI offer documents ↗</a>
        </div>
        <p className="note">Reported snapshot references: <a href="https://www.ipomarket.in/ipo-calendar/december-2026" target="_blank" rel="noopener noreferrer">December offer calendar</a>{" · "}<a href="https://ipo24by7.com/ipo/calendar/2026/december/" target="_blank" rel="noopener noreferrer">Independent offer calendar</a>{" · "}<a href="https://www.arthneeti.com/blog/ipos-listing-december-2026-dates-subscription" target="_blank" rel="noopener noreferrer">Reported allotment dates</a>.</p>
      </section>
    </div>
  );
}
