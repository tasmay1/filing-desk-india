import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarDays, ChartNoAxesCombined, CircleCheck, Clock3, FileText, Flag, MapPin, Wallet } from "lucide-react";
import { Issuer } from "./identity";

type Milestone = { label: string; date: string; state: "past" | "today" | "future" | "unknown" };
type Fact = [string, string | number | null | undefined];
const textValue = (value: Fact[1]) => value == null || value === "—" ? "Not confirmed" : value;

export function milestone(label: string, display: string | null | undefined, iso: string | null | undefined, asOf: string): Milestone {
  return { label, date: display || "Not confirmed", state: !iso ? "unknown" : iso < asOf ? "past" : iso === asOf ? "today" : "future" };
}
export function IpoOverview({company, segment, status, updated, investment, investmentLabel, shares, facts, steps, allotmentUrl, children}: {
  company: string; segment: string; status: string; updated: string; investment: string; investmentLabel: string; shares?: string;
  facts: Fact[]; steps: Milestone[]; allotmentUrl?: string | null; children?: ReactNode;
}) {
  const icons = [Flag, Clock3, CircleCheck, MapPin];
  const metricIcons = [CalendarDays, Wallet, ChartNoAxesCombined, FileText, CalendarDays, MapPin];
  return (
    <div className="stack" style={{marginBottom:24}}>
      <p className="note" style={{display:"flex",alignItems:"center",gap:7,margin:0}}><Clock3 size={14}/>{updated}</p>
      <section className="panel" aria-label="IPO at a glance" style={{overflow:"hidden"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:20,flexWrap:"wrap",padding:"24px"}}>
          <div style={{display:"flex",alignItems:"center",gap:14,minWidth:0}}>
            <Issuer name={company}/>
            <div><h2 style={{margin:"0 0 8px",fontSize:"clamp(1.2rem, 2.2vw, 1.75rem)"}}>{company} IPO</h2>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}><span className="tag">{segment}</span><span className="tag" data-kind={status.toLowerCase()}>{status}</span></div>
            </div>
          </div>
          <div style={{display:"grid",gap:5,justifyItems:"start"}}>
            <small>{investmentLabel}</small>
            <strong style={{fontSize:"1.65rem",fontVariantNumeric:"tabular-nums"}}>{textValue(investment)}</strong>
            {shares && <small>{shares}</small>}
            {allotmentUrl ? <a className="button" href={allotmentUrl} target="_blank" rel="noopener noreferrer">Check allotment ↗</a> : <a className="button" href="#allotment">Allotment information ↓</a>}
          </div>
        </div>
        <dl style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,145px),1fr))",margin:0,borderTop:"1px solid color-mix(in srgb,currentColor 15%,transparent)",borderBottom:"1px solid color-mix(in srgb,currentColor 15%,transparent)"}}>
          {facts.map(([name,value], index) => {const Icon = metricIcons[index % metricIcons.length]; return <div key={name} style={{padding:"16px",borderRight:"1px solid color-mix(in srgb,currentColor 12%,transparent)"}}><dt style={{fontSize:11,fontWeight:700,textTransform:"uppercase",display:"flex",alignItems:"center",gap:5,letterSpacing:".04em",marginBottom:7}}><Icon size={14}/>{name}</dt><dd style={{margin:0,fontSize:14,fontWeight:650,overflowWrap:"anywhere"}}>{textValue(value)}</dd></div>;})}
        </dl>
        <div style={{padding:"24px 12px 20px"}}>
          <ol aria-label="IPO timeline" style={{listStyle:"none",display:"grid",gridTemplateColumns:"repeat(4,minmax(0,1fr))",padding:0,margin:0}}>
            {steps.map((step,index) => {const Icon = icons[index % icons.length]; return <li key={step.label} style={{position:"relative",textAlign:"center",minWidth:0,padding:"0 4px",display:"grid",justifyItems:"center",gap:6}}>
              {index < steps.length - 1 && <span aria-hidden="true" style={{position:"absolute",top:16,left:"50%",width:"100%",height:2,background:step.state === "past" ? "#138a72" : "color-mix(in srgb,currentColor 18%,transparent)"}}/>}
              <span style={{position:"relative",width:34,height:34,display:"grid",placeItems:"center",borderRadius:"50%",background:step.state === "past" ? "#138a72" : step.state === "today" ? "#315da8" : "#627080",color:"#fff"}}><Icon size={16}/></span>
              <strong style={{fontSize:13,overflowWrap:"anywhere"}}>{textValue(step.date)}</strong>
              <small>{step.label}</small><small style={{fontSize:10,fontWeight:700,textTransform:"uppercase"}}>{step.state === "past" ? "Date passed" : step.state === "today" ? "Today" : step.state === "future" ? "Scheduled" : "Unconfirmed"}</small>
            </li>;})}
          </ol>
        </div>
      </section>
      <nav aria-label="IPO page sections" style={{display:"flex",gap:8,flexWrap:"wrap",position:"sticky",top:0,zIndex:2}}>
        {[["Subscription","subscription"],["IPO details","issue-details"],["Lot size","lot-size"],["Allotment","allotment"],["Reservation","reservation"],["Financials","financials"],["Valuations","valuations"]].map(([name,id])=><a className="button" key={id} href={"#"+id}>{name}</a>)}
      </nav>
      {children}
    </div>
  );
}
export function IpoDemand({company, rows, updated}: {company:string; rows: [string, number | null | undefined][]; updated:string}) {
  const max = Math.max(1,...rows.map(([,value])=>Number(value ?? 0)));
  return <section id="subscription" className="panel pad" style={{scrollMarginTop:90,marginBottom:20}}>
    <div className="panel-head"><h2>{company} IPO subscription</h2><a className="link" href="#subscription-history">View details ↓</a></div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,300px),1fr))",gap:"18px 28px",margin:"18px 0"}}>
      {rows.map(([category,value]) => <div key={category}>
        <div style={{display:"flex",justifyContent:"space-between",gap:12,marginBottom:8}}><span>{category}</span><strong>{value == null ? "Unavailable" : Number(value).toFixed(2)+"×"}</strong></div>
        <div aria-label={category + (value == null ? ": data unavailable" : ": "+value+" times subscribed")} style={{height:6,borderRadius:8,background:"color-mix(in srgb,currentColor 13%,transparent)",overflow:"hidden"}}>
          {value != null && <div style={{height:"100%",width:Math.max(0,Math.min(100,Number(value)/max*100))+"%",background:"linear-gradient(90deg,#315da8,#138a72)",borderRadius:8}}/>}
        </div>
      </div>)}
    </div>
    <p className="note">{updated}</p>
  </section>;
}
export function IpoLot({shares, cap, cost, minimum}: {shares:string;cap:string;cost:string;minimum?:string}) {
  return <section id="lot-size" className="panel pad" style={{scrollMarginTop:90}}>
    <h2>Market lot size</h2><div className="table-scroll"><table className="table"><thead><tr><th>Application</th><th>Shares</th><th>Amount at cap</th></tr></thead><tbody><tr><td>One lot</td><td>{textValue(shares)}</td><td>{textValue(cost)}</td></tr></tbody></table></div>
    <p className="note">{minimum ? "Minimum application at cap: "+minimum+"." : "One lot is not necessarily the minimum application, especially for SME issues."} Price band: {textValue(cap)}.</p>
    <Link className="link" href="/calculators?tool=ipo">Open IPO calculator →</Link>
  </section>;
}
