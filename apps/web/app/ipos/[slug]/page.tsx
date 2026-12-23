import { IpoOverview, IpoDemand, IpoLot } from "@/components/ipo-detail-overview";
import { confirmedStep } from "@/lib/milestones";
import { milestone } from "@/lib/ipo-milestones";
import { snapshotEntries, snapshotCost, snapshotExtra, snapshotSegment, snapshotStatus } from "@/lib/ipo-snapshot";
import { companyPath, companyRecords } from "@/lib/companies";
import { ipoDescription, ipoName, ipoQuestions, ipoTitle } from "@/lib/ipo-seo";
import { References } from "@/components/references";
import { canIndex } from "@/lib/config";
import type { Metadata } from "next";
import Link from "next/link";
import { Calculator } from "lucide-react";
import { notFound } from "next/navigation";
import { SubscriptionTrend } from "@/components/ipo-subscription-trend";
import { desk, ipo, subscriptions } from "@/lib/data";
import { isDemo } from "@/lib/demo";
import {
  rupees,
  band,
  shortDate,
  label,
  ipoStatus,
  istDate,
  istTime,
  safeUrl,
} from "@/lib/format";
import { Section, DemoNotice } from "@/components/shell";
import { Save } from "@/components/personal";
import { Share } from "@/components/share";
import { SourceTrustBar } from "@/components/terminal/verification-drawer";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const snapshot = isDemo() && snapshotEntries.find((entry) => entry.slug === slug);
  if (snapshot) return { title: snapshot.company + " IPO | Editorial reference", robots: { index: false, follow: true } };
  const i = await ipo(slug);
  const title = i ? ipoTitle(i, (await subscriptions(i.id)).length > 0) : "IPOs";
  const description = i ? ipoDescription(i) : undefined;
  return {
    title,
    description,
    openGraph: i
      ? {
          title,
          description,
          url: "/ipos/" + i.slug,
          images: ["/social.png"],
          type: "website",
        }
      : undefined,
    alternates: { canonical: i ? "/ipos/" + i.slug : undefined },
    robots: { index: canIndex() && Boolean(i), follow: canIndex() },
  };
}
export default async function Page({ params }: Props) {
  const slug = (await params).slug;
  const snapshot = isDemo() && snapshotEntries.find((entry) => entry.slug === slug);
  if (snapshot) return <SnapshotDetail entry={snapshot} />;
  const i = await ipo(slug);
  if (!i) notFound();
  const demo = isDemo(),
    rows = await subscriptions(i.id),
    latest = rows.at(-1),
    data = await desk(),
    stories = companyRecords(data, i.company_name).news.slice(0, 5),
    others = data.ipos
      .filter((o) => o.slug !== i.slug && ["open", "upcoming"].includes(o.status))
      .slice(0, 6),
    questions = ipoQuestions(i);
  const facts: Record<string, string | number | null> = {
    Segment: i.segment === "sme" ? "SME" : "Mainboard",
    Status: ipoStatus(i.status),
    Exchange: i.exchange,
    "Price band": band(i.price_low, i.price_high),
    "Minimum lots": i.minimum_lots ?? null,
    "Minimum at cap":
      i.minimum_lots && i.price_high && i.lot_size
        ? rupees(i.minimum_lots * i.price_high * i.lot_size)
        : null,
    "Lot size": i.lot_size,
    "One lot at cap":
      i.price_high && i.lot_size ? rupees(i.price_high * i.lot_size) : null,
    "Issue size": rupees(i.issue_size_rupees),
    "Fresh issue": rupees(i.fresh_issue_rupees),
    "Offer for sale": rupees(i.offer_for_sale_rupees),
    Opens: i.open_date ? shortDate(i.open_date, true) : null,
    Closes: i.close_date ? shortDate(i.close_date, true) : null,
    Allotment: i.allotment_date ? shortDate(i.allotment_date, true) : null,
    Listing: i.listing_date ? shortDate(i.listing_date, true) : null,
    Registrar: i.registrar,
  };
  const links = [
    ["RHP", i.rhp_url],
    ["DRHP", i.drhp_url],
    ["Official allotment status", i.official_allotment_url],
    ["Original source", i.source_url],
  ];
  return (
    <Section
      active="/ipos"
      title={i.company_name + " IPO"}
      parent={{ href: "/ipos", title: "IPO Tracker" }}
    >
      {demo && <DemoNotice />}
      <SourceTrustBar
        meta={{
          sourceName: i.source?.name,
          sourceUrl: i.source_url || i.rhp_url || i.drhp_url,
          verifiedAt: i.verified_at,
          demo,
          citationTitle: `${i.company_name} IPO`,
        }}
      />
      <IpoOverview
        company={i.company_name}
        segment={i.segment === "sme" ? "SME" : "Mainboard"}
        status={ipoStatus(i.status)}
        updated={demo ? "Illustrative data" : "Verified " + istDate(i.verified_at) + " · " + istTime(i.verified_at) + " IST"}
        investment={i.minimum_lots && i.price_high && i.lot_size ? rupees(i.minimum_lots * i.price_high * i.lot_size) : i.price_high && i.lot_size ? rupees(i.price_high * i.lot_size) : "—"}
        investmentLabel={i.minimum_lots ? "Minimum at upper price" : "One lot at upper price"}
        shares={i.lot_size ? String(i.lot_size) + " shares per lot" : undefined}
        facts={[
          ["IPO dates", (i.open_date ? shortDate(i.open_date,true) : "—") + " – " + (i.close_date ? shortDate(i.close_date,true) : "—")],
          ["Price band", band(i.price_low,i.price_high)], ["Issue size", rupees(i.issue_size_rupees)], ["Lot size", i.lot_size],
          ["Listing", i.listing_date ? shortDate(i.listing_date,true) : null], ["Listing at", i.exchange],
        ]}
        steps={([
          ["Verified", i.verified_at ? istDate(i.verified_at) : null],
          ["Opening", i.open_date],
          ["Closing", i.close_date],
          ["Allotment", i.allotment_date],
          ["Listing", i.listing_date],
        ] as const).map(([name, date]) =>
          milestone(
            name,
            date ? shortDate(date, true) : null,
            date,
            istDate(new Date().toISOString()),
            confirmedStep(i,name),
          ),
        )}
        allotmentUrl={safeUrl(i.official_allotment_url)}
      />
      <IpoDemand company={i.company_name} rows={[
        ["Qualified institutional buyers (QIB)", latest?.qib_multiple == null ? null : Number(latest.qib_multiple)],
        ["Non-institutional investors (NII)", latest?.nii_multiple == null ? null : Number(latest.nii_multiple)],
        [i.segment === "sme" ? "Individual investors" : "Retail investors", latest?.retail_multiple == null ? null : Number(latest.retail_multiple)],
        ["Small HNI (sHNI)", latest?.small_hni_multiple == null ? null : Number(latest.small_hni_multiple)],
        ["Big HNI (bHNI)", latest?.big_hni_multiple == null ? null : Number(latest.big_hni_multiple)],
        ["Employee", latest?.employee_multiple == null ? null : Number(latest.employee_multiple)],
        ["Shareholder", latest?.shareholder_multiple == null ? null : Number(latest.shareholder_multiple)],
        ["Total", latest?.total_multiple == null ? null : Number(latest.total_multiple)],
      ]} updated={latest ? (demo ? "Example observation" : "Observed " + istDate(latest.observed_at) + " · " + istTime(latest.observed_at) + " IST" + (latest.is_final ? " · Final figures" : " · Provider snapshot; may be delayed")) : "Verified subscription observations unavailable. No estimated figures are shown."}/>
      <div className="actions">
        <Save
          demo={demo}
          entry={{
            id: i.id,
            kind: "ipo",
            title: i.company_name,
            href: "/ipos/" + i.slug,
          }}
        />
        <Share title={i.company_name + " IPO"} />
        {i.price_high && i.lot_size ? (
          <Link
            href={
              "/calculators?tool=ipo&price=" +
              i.price_high +
              "&shares=" +
              i.lot_size +
              (i.minimum_lots ? "&lots=" + i.minimum_lots : "") +
              (demo ? "&sample=1" : "")
            }
          >
            <Calculator size={15} />
            Calculate lot cost
          </Link>
        ) : null}
        <Link href={companyPath(i.company_name)}>Company page</Link>
        <Link href={"/filings?company=" + encodeURIComponent(i.company_name)}>
          Company filings
        </Link>
      </div>
      <div className="two-columns">
        <section id="issue-details" className="panel pad" style={{scrollMarginTop:90}}>
          <h2>Issue details</h2>
          <dl className="facts">
            {Object.entries(facts).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v ?? "Unavailable"}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="panel pad detail">
          <h2>Business overview</h2>
          <p className="prose">
            {i.description ?? "No verified overview supplied."}
          </p>
          <h2>Use of proceeds</h2>
          <p>
            {i.purpose ?? "Unavailable until confirmed in the offer document."}
          </p>
          <h2>Offer documents</h2>
          <div className="actions">
            {links
              .filter(([, u]) => safeUrl(u))
              .map(([n, u]) => (
                <a
                  key={n}
                  href={safeUrl(u)!}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {n} ↗
                </a>
              ))}
          </div>
          {!links.some(([, u]) => safeUrl(u)) && (
            <p>No verified document links supplied.</p>
          )}
          <p className="note">
            {demo
              ? "Illustrative record"
              : "Verified " +
                istDate(i.verified_at) +
                " · " +
                istTime(i.verified_at) +
                " IST · " +
                i.source?.name}
          </p>
        </section>
      </div>
      <IpoLot shares={i.lot_size ? String(i.lot_size) : "—"} cap={band(i.price_low,i.price_high)} cost={i.price_high && i.lot_size ? rupees(i.price_high * i.lot_size) : "—"} minimum={i.minimum_lots && i.price_high && i.lot_size ? rupees(i.minimum_lots * i.price_high * i.lot_size) : undefined}/>
      <section id="allotment" className="panel pad" style={{marginTop:20,scrollMarginTop:90}}><h2>Allotment information</h2><p>{i.allotment_date ? shortDate(i.allotment_date,true) : "Date not confirmed"} · {i.registrar ?? "Registrar not confirmed"}</p>{safeUrl(i.official_allotment_url) && <a className="link" href={safeUrl(i.official_allotment_url)!} target="_blank" rel="noopener noreferrer">Official allotment status ↗</a>}</section>
      <section id="subscription-history" className="panel pad" style={{ marginTop: 24, scrollMarginTop:90 }}>
        <h2>Subscription history</h2>
        {latest ? (
          <>
            <p>
              {demo ? "Example updated" : "Observed"}{" "}
              {istDate(latest.observed_at)} · {istTime(latest.observed_at)} IST
              {latest.verified_at ? ` · Verified ${istDate(latest.verified_at)} ${istTime(latest.verified_at)} IST` : " · Verification time unavailable"}
            </p>
            {latest.lower_bound_multiple != null && (
              <p className="note">Overall lower bound: ≥ {latest.lower_bound_multiple}×. The net offer needed for an exact multiple is unavailable.</p>
            )}
            <SubscriptionTrend rows={rows} />
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    {[
                      "Bidding day · observed (IST)",
                      "Retail",
                      "QIB",
                      "NII",
                      "sHNI",
                      "bHNI",
                      "Employee",
                      "Shareholder",
                      "Total",
                      "Applications",
                      "Shares bid / offered",
                      "Source",
                    ].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td>{i.open_date ? (() => { const n = Math.floor((Date.parse(istDate(r.observed_at)) - Date.parse(i.open_date)) / 86400000) + 1; return n > 0 ? `D${n} · ` : ""; })() : ""}{istDate(r.observed_at)} {istTime(r.observed_at)}</td>
                      {[
                        r.retail_multiple,
                        r.qib_multiple,
                        r.nii_multiple,
                        r.small_hni_multiple,
                        r.big_hni_multiple,
                        r.employee_multiple,
                        r.shareholder_multiple,
                        r.total_multiple,
                      ].map((v, n) => (
                        <td key={n}>{n === 7 && r.lower_bound_multiple != null ? "≥ " + r.lower_bound_multiple + "×" : v == null ? "—" : v + "×"}</td>
                      ))}
                      <td>{r.applications == null ? "—" : Number(r.applications).toLocaleString("en-IN")}</td>
                      <td>{r.shares_bid == null ? "—" : Number(r.shares_bid).toLocaleString("en-IN")} / {r.shares_offered == null ? "—" : Number(r.shares_offered).toLocaleString("en-IN")}</td>
                      <td>{r.source_url ? <a href={r.source_url} target="_blank" rel="noopener noreferrer">ipos.markets ↗</a> : "—"}{r.verified_at && <><br/><small>Verified {istDate(r.verified_at)} {istTime(r.verified_at)} IST</small></>}{r.is_final && <><br/><strong>Final</strong></>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p>Verified subscription observations are unavailable.</p>
        )}
      </section>
      <div className="two-columns">
        {[
          ["Key strengths", i.strengths],
          ["Risk factors", i.risks],
          ["Promoters", i.promoters],
          ["Lead managers", i.lead_managers],
        ].filter(([, values]) => (values as string[]).length > 0).map(([title, values]) => (
          <section className="panel pad" key={String(title)}>
            <h2>{String(title)}</h2>
            {(values as string[]).length ? (
              <ul className="bullets">
                {(values as string[]).map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            ) : (
              <p>Not supplied in the verified record.</p>
            )}
          </section>
        ))}
      </div>
      <section id="reservation" className="panel pad" style={{marginTop:20,scrollMarginTop:90}}><h2>Investor reservation</h2><p>See the official offer document for the category allocation and reservation rules. Subscription multiples do not establish allocation percentages.</p></section>
      <section id="financials" className="panel pad" style={{ marginTop: 24, scrollMarginTop:90 }}>
        <h2>Financial history and peer comparison</h2>
        {Object.keys(i.financials).length ? (
          <dl className="financials">
            {Object.entries(i.financials).map(([k, v]) => (
              <div key={k}>
                <dt>{label(k)}</dt>
                <dd>
                  <Figure value={v} />
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p>
            Revenue, profit, debt, financial ratios, peer comparison and listing
            performance will appear when verified financials are supplied.
          </p>
        )}
      </section>
      {i.detail_sources?.length ? (
        <p className="note" style={{ marginTop: 12 }}>
          Details filled from approved sources:{" "}
          {i.detail_sources.map((d, n) => {
            const href = safeUrl(d.url);
            return (
              <span key={n}>
                {n ? "; " : ""}
                {d.fields.map((f) => detailField[f] ?? label(f)).join(", ")} from{" "}
                {href ? <a href={href} target="_blank" rel="noopener noreferrer">{d.name} ↗</a> : d.name}
                , checked {istDate(d.checkedAt)}
              </span>
            );
          })}
          .
        </p>
      ) : null}
      <section id="valuations" className="panel pad" style={{marginTop:20,scrollMarginTop:90}}><h2>Valuations</h2><p>See verified financial metrics above and the offer documents for the basis of issue price. No valuation estimate is supplied here.</p></section>
      {!!questions.length && (
        <section id="questions" className="panel pad detail" style={{ marginTop: 20, scrollMarginTop: 90 }}>
          <h2>{ipoName(i)}: common questions</h2>
          {questions.map(([question, answer]) => (
            <div key={question}>
              <h3>{question}</h3>
              <p>{answer}</p>
            </div>
          ))}
        </section>
      )}
      {!!(stories.length || others.length) && (
        <div className="two-columns" style={{ marginTop: 20 }}>
          {!!stories.length && (
            <section className="panel pad">
              <h2>{ipoName(i)} news</h2>
              <ul className="bullets">
                {stories.map((s) => (
                  <li key={s.slug}>
                    <Link className="link" href={"/news/" + s.slug}>{s.headline}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!!others.length && (
            <section className="panel pad">
              <h2>Other open and upcoming IPOs</h2>
              <ul className="bullets">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link className="link" href={"/ipos/" + o.slug}>{ipoName(o)}</Link>
                    {" · "}{ipoStatus(o.status)}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
      <References record={i} />
    </Section>
  );
}

const detailField: Record<string, string> = {
  registrar: "registrar",
  official_allotment_url: "allotment link",
  lead_managers: "lead managers",
  promoters: "promoters",
  financials: "financials",
  strengths: "strengths",
  risks: "risks",
};

function Figure({ value, depth = 0 }: { value: unknown; depth?: number }) {
  if (value == null) return "—";
  if (typeof value !== "object") return String(value);
  if (depth >= 4) return "See original document";
  return (
    <div className="figure-values">
      {Object.entries(value).map(([key, val]) => (
        <div key={key}>
          <small>
            {Array.isArray(value) ? "Entry " + (Number(key) + 1) : label(key)}
          </small>
          <Figure value={val} depth={depth + 1} />
        </div>
      ))}
    </div>
  );
}

function SnapshotDetail({ entry }: { entry: (typeof snapshotEntries)[number] }) {
  const [window, price, shares, listing] = entry.details;
  const extra = snapshotExtra(entry);
  const match = /^(\d+)–(\d+) (\w+)$/.exec(window);
  const dateLabel = (day: string | undefined) => day && day !== "—" ? day + " 2026" : null;
  const iso = (day: string | undefined) => {
    const result = /^(\d{1,2}) Dec$/.exec(day ?? "");
    return result ? "2026-12-" + result[1].padStart(2,"0") : null;
  };
  const open = match ? match[1]+" "+match[3] : undefined;
  const close = match ? match[2]+" "+match[3] : undefined;
  const steps = ([["Open date",open],["Close date",close],["Allotment date",extra.allotment],["Listing date",listing]] as const).map(([name,date])=>milestone(name,dateLabel(date),iso(date),"2026-12-13"));
  const docUrl = `https://www.sebi.gov.in/filings/public-issues/${entry.path}`;
  const segment = snapshotSegment(entry);
  return (
    <Section active="/ipos" title={entry.company + " IPO"} parent={{ href: "/ipos", title: "IPO Tracker" }}>
      <p className="notice">Editorial reference only. Reported offer terms are not officially verified; confirm in the latest offer documents before applying. Timeline indicates reported dates, not confirmation of completed events.</p>
      <IpoOverview company={entry.company} segment={segment} status={snapshotStatus(entry)} updated="Editorial snapshot · 13 Dec 2026 IST · not live" investment={snapshotCost(entry)} investmentLabel="Reported one-lot cost at upper price" shares={shares === "—" ? undefined : shares + " shares per lot"} facts={[
        ["IPO dates", window + " 2026"], ["Price band",price], ["Issue size",extra.issueSize], ["Lot size",shares],
        ["Listing",dateLabel(listing)], ["Listing at","Check official document"],
      ]} steps={steps}/>
      <IpoDemand company={entry.company} rows={[
        ["Qualified institutional buyers (QIB)",null],["Non-institutional investors (NII)",null],
        [segment === "SME" ? "Individual investors" : "Retail individual investors",null],["bHNI",null],["sHNI",null],["Total",null],
      ]} updated="No authorized verified subscription figures available. Empty bars indicate unavailable data, not zero subscription."/>
      <div className="two-columns">
        <section id="issue-details" className="panel pad" style={{scrollMarginTop:90}}>
          <h2>{entry.company} IPO details</h2>
          <dl className="facts">
            {[["Reported status",snapshotStatus(entry)],["Segment",segment],["Price band",price],["Offer window",window+" 2026"],["Issue size",extra.issueSize ?? "Not confirmed"],["Allotment",dateLabel(extra.allotment) ?? "Not confirmed"],["Listing",dateLabel(listing) ?? "Not confirmed"],["GMP","Not published"]].map(([name,value])=><div key={name}><dt>{name}</dt><dd>{value === "—" ? "Not confirmed" : value}</dd></div>)}
          </dl>
        </section>
        <IpoLot shares={shares} cap={price} cost={snapshotCost(entry)}/>
      </div>
      <div className="two-columns" style={{marginTop:20}}>
        <section id="allotment" className="panel pad" style={{scrollMarginTop:90}}><h2>Allotment information</h2><p>Reported date: {dateLabel(extra.allotment) ?? "Not confirmed"}. Allotment result has not been verified.</p><div className="actions"><a href="https://www.bseindia.com/investors/appli_check.aspx" target="_blank" rel="noopener noreferrer">BSE application status ↗</a><a href={docUrl} target="_blank" rel="noopener noreferrer">Offer document ↗</a></div></section>
        <section id="reservation" className="panel pad" style={{scrollMarginTop:90}}><h2>Investor reservation</h2><dl className="facts">{["QIB","NII",segment === "SME" ? "Individual" : "Retail"].map(n=><div key={n}><dt>{n}</dt><dd>Not verified</dd></div>)}</dl><p className="note">Refer to the official document for allocation rules.</p></section>
      </div>
      <section id="subscription-history" className="panel pad" style={{marginTop:20,scrollMarginTop:90}}><h2>Subscription history</h2><p>Verified subscription history is unavailable.</p><a className="link" href="https://www.nseindia.com/market-data/issue-information" target="_blank" rel="noopener noreferrer">NSE issue information ↗</a></section>
      <div className="two-columns" style={{marginTop:20}}>
        <section id="financials" className="panel pad" style={{scrollMarginTop:90}}><h2>Company financials</h2><div className="table-scroll"><table className="table"><thead><tr><th>Metric</th><th>Latest verified period</th></tr></thead><tbody>{["Revenue","Profit after tax","Assets","Borrowings","Net worth"].map(n=><tr key={n}><td>{n}</td><td>Not verified</td></tr>)}</tbody></table></div></section>
        <section id="valuations" className="panel pad" style={{scrollMarginTop:90}}><h2>Valuation metrics</h2><dl className="facts">{["P/E","EPS","RoE","RoCE","P/B"].map(n=><div key={n}><dt>{n}</dt><dd>Not verified</dd></div>)}</dl></section>
      </div>
      <section className="panel pad" style={{marginTop:20}}><h2>Offer documents and research</h2><p>Check business overview, issue proceeds, risk factors and financial statements in the prospectus. Earlier drafts may not establish final terms.</p><div className="actions"><a href={docUrl} target="_blank" rel="noopener noreferrer">{entry.type} ↗</a><a href="https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=3&ssid=15" target="_blank" rel="noopener noreferrer">SEBI public issues ↗</a><Link href="/ipos">← All IPOs</Link></div></section>
    </Section>
  );
}
