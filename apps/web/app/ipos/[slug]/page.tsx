import { snapshotEntries, snapshotCost, snapshotExtra, snapshotSegment } from "@/lib/ipo-snapshot";
import { References } from "@/components/references";
import { canIndex } from "@/lib/config";
import type { Metadata } from "next";
import Link from "next/link";
import { Calculator } from "lucide-react";
import { notFound } from "next/navigation";
import { ipo, subscriptions } from "@/lib/data";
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
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const snapshot = snapshotEntries.find((entry) => entry.slug === slug);
  if (snapshot) return { title: snapshot.company + " IPO | Editorial reference", robots: { index: false, follow: true } };
  const i = await ipo(slug);
  return {
    title: i ? i.company_name + " IPO" : "IPOs",
    description: i?.description ?? undefined,
    openGraph: i
      ? {
          title: i.company_name + " IPO",
          description: i.description ?? undefined,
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
  const snapshot = snapshotEntries.find((entry) => entry.slug === slug);
  if (snapshot) return <SnapshotDetail entry={snapshot} />;
  const i = await ipo(slug);
  if (!i) notFound();
  const demo = isDemo(),
    rows = await subscriptions(i.id),
    latest = rows.at(-1);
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
        <Link href={"/filings?company=" + encodeURIComponent(i.company_name)}>
          Company filings
        </Link>
      </div>
      <div className="two-columns">
        <section className="panel pad">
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
      <section className="panel pad" style={{ marginTop: 24 }}>
        <h2>Subscription tracker</h2>
        {latest ? (
          <>
            <p>
              {demo ? "Example updated" : "Last verified"}{" "}
              {istDate(latest.verified_at)} · {istTime(latest.verified_at)} IST
            </p>
            <div className="bars">
              {(["retail", "qib", "nii", "employee", "total"] as const).map(
                (k) => {
                  const v = latest[(k + "_multiple") as keyof typeof latest];
                  return (
                    <div key={k}>
                      <span>{k.toUpperCase()}</span>
                      <meter
                        min={0}
                        max={Math.max(
                          ...[
                            latest.retail_multiple,
                            latest.nii_multiple,
                            latest.qib_multiple,
                            latest.employee_multiple,
                            latest.total_multiple,
                          ].map((v) => Number(v ?? 0)),
                          1,
                        )}
                        value={Number(v ?? 0)}
                      />
                      <span>{v == null ? "Unavailable" : v + "×"}</span>
                    </div>
                  );
                },
              )}
            </div>
            <div className="table-scroll">
              <table className="table">
                <thead>
                  <tr>
                    {[
                      "Observed (IST)",
                      "Retail",
                      "QIB",
                      "NII",
                      "Employee",
                      "Total",
                    ].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td>
                        {istDate(r.observed_at)} {istTime(r.observed_at)}
                      </td>
                      {[
                        r.retail_multiple,
                        r.qib_multiple,
                        r.nii_multiple,
                        r.employee_multiple,
                        r.total_multiple,
                      ].map((v, n) => (
                        <td key={n}>{v == null ? "—" : v + "×"}</td>
                      ))}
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
        ].map(([title, values]) => (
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
      <section className="panel pad" style={{ marginTop: 24 }}>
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
      <References record={i} />
    </Section>
  );
}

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
  const facts = [
    ["Status in dated reference", entry.group],
    ["Segment", snapshotSegment(entry)],
    ["Offer window (2026)", window],
    ["Reported price band per share", price],
    ["Reported shares per lot", shares],
    ["Scheduled / reported listing date (2026)", listing],
    ["One lot at upper price", snapshotCost(entry)],
    ["Reported allotment date", extra.allotment ?? "Check current official notice"],
    ["Reported issue size", extra.issueSize ?? "Not yet verified"],
    ["Subscription", "Not yet verified"],
    ["GMP", "Not published"],
  ];
  return (
    <Section active="/ipos" title={entry.company + " IPO"} parent={{ href: "/ipos", title: "IPO Tracker" }}>
      <p className="notice">Editorial reference dated 13 December 2026 (IST), not a verified or live record. Dates and offer terms are reported figures; confirm them in the latest official documents before applying. No investment recommendation.</p>
      <div className="two-columns">
        <section className="panel pad">
          <h2>Issue details</h2>
          <dl className="facts">
            {facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value === "—" ? "Not confirmed" : value}</dd></div>)}
          </dl>
        </section>
        <section className="panel pad detail">
          <h2>Official offer documents</h2>
          <p>Read the latest prospectus, risk factors, financial statements and applicable offer conditions. Earlier drafts do not establish final offer terms.</p>
          <p><a className="link" href={`https://www.sebi.gov.in/filings/public-issues/${entry.path}`} target="_blank" rel="noopener noreferrer">{entry.type} ↗</a></p>
          <p><a className="link" href="https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=3&ssid=15" target="_blank" rel="noopener noreferrer">SEBI public issues directory ↗</a></p>
          <h2>Reported data references</h2>
          <p><a className="link" href="https://www.indmoney.com/ipo/mainboard" target="_blank" rel="noopener noreferrer">INDmoney mainboard IPO tracker ↗</a></p>
          <p><a className="link" href="https://www.ipomarket.in/ipo-calendar/december-2026" target="_blank" rel="noopener noreferrer">December 2026 IPO calendar ↗</a></p>
        </section>
      </div>
      <section className="panel pad" style={{ marginTop: 24 }}>
        <h2>IPO timeline</h2>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:12}}>
          {[["Bidding window",window],["Allotment",extra.allotment ?? "Not confirmed"],["Listing",listing]].map(([step,value]) => <div key={step} className="panel pad"><small>{step}</small><p><strong>{value === "—" ? "Not confirmed" : value}</strong></p></div>)}
        </div>
      </section>
      <section className="panel pad" style={{ marginTop: 24 }}>
        <h2>Subscription status</h2>
        <dl className="facts">
          {["QIB", "NII", snapshotSegment(entry) === "SME" ? "Individual" : "Retail", "Total"].map(category => <div key={category}><dt>{category}</dt><dd>Not available</dd></div>)}
        </dl>
        <p className="note">No authorized verified subscription data currently available.</p>
        <div className="actions">
          <a href="https://www.nseindia.com/market-data/issue-information" target="_blank" rel="noopener noreferrer">Exchange issue information ↗</a>
          <a href="https://www.bseindia.com/investors/appli_check.aspx" target="_blank" rel="noopener noreferrer">Check BSE application status ↗</a>
        </div>
      </section>
      <section className="panel pad" style={{ marginTop: 24 }}>
        <h2>Company research and financials</h2>
        <p>Business overview, revenue, profit, issue proceeds and company-specific risks will appear when independently verified and cleared for publication. Consult the linked prospectus in the meantime.</p>
        <Link className="link" href="/ipos">← All IPOs</Link>
      </section>
    </Section>
  );
}
