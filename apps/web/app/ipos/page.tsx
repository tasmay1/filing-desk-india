import Link from "next/link";
import { groups, snapshotDetails, snapshotHref } from "@/lib/ipo-snapshot";
import { Section, DataState } from "@/components/shell";
import { IpoDesk } from "@/components/issues";
import { desk } from "@/lib/data";
export const dynamic = "force-dynamic";
export const metadata = {
  alternates: { canonical: "/ipos" },
  title: "IPO Tracker",
  description:
    "Follow mainboard and SME offers from opening through allotment and listing.",
};

function OfficialDocumentDirectory() {
  return (
    <div className="stack">
      <section className="panel">
        <div className="panel-head">
          <h2>IPO editorial snapshot and document directory</h2>
        </div>
        <p className="notice">
          Selected issues from public reporting, dated 13 December 2026 (IST); individual offer terms are not yet officially verified. This is a dated
          reference list, not a live bidding feed. For the latest dates, price
          bands, application sizes and allotment information, consult the
          current issuer documents and exchange announcements. Upcoming price bands are omitted where reports conflict. Listing dates for unlisted issues are scheduled, not guaranteed. Some links point
          to earlier drafts; these do not establish final offer terms.
        </p>
        <p className="notice">
          <a href="https://www.sebi.gov.in/sebiweb/home/HomeAction.do?doListing=yes&sid=3&ssid=15" target="_blank" rel="noopener noreferrer">
            SEBI public issues directory ↗
          </a>{" · "}
          <a href="https://groww.in/ipo" target="_blank" rel="noopener noreferrer">
            External IPO tracker ↗
          </a>{" · "}
          <a href="https://www.indmoney.com/ipo/mainboard" target="_blank" rel="noopener noreferrer">Mainboard cross-check ↗</a>{" · "}
          <a href="https://www.ipomarket.in/ipo-calendar/december-2026" target="_blank" rel="noopener noreferrer">Offer dates and lot sizes ↗</a>
        </p>
      </section>
      {groups.map((group) => (
        <section className="panel" key={group.label}>
          <div className="panel-head"><h2>{group.label}</h2></div>
          <div className="table-scroll" tabIndex={0} role="region" aria-label={group.label}>
            <table className="table">
              <thead><tr><th>Company</th><th>Offer window (2026)</th><th>Price band (per share)</th><th>Shares per lot</th><th>Listing date (2026)</th><th>Official SEBI link</th></tr></thead>
              <tbody>
                {group.entries.map(([company, path, type]) => (
                  <tr key={path}>
                    <td><Link className="link" href={snapshotHref(company)}>{company} ↗</Link></td>
                    {(snapshotDetails[company] ?? ["—", "—", "—", "—"]).map((value, index) => <td key={index}>{value}</td>)}
                    <td>
                      <a href={`https://www.sebi.gov.in/filings/public-issues/${path}`} target="_blank" rel="noopener noreferrer">
                        {type} ↗
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
export default async function Page() {
  const data = await desk();
  return (
    <Section
      active="/ipos"
      title="IPO Tracker"
      description="Follow mainboard and SME offers from opening through allotment and listing."
    >
      <DataState state={data.state} />
      {data.ipos.length > 0 && <IpoDesk ipos={data.ipos} />}
      {data.state !== "demo" && <OfficialDocumentDirectory />}
      <section className="panel">
        <div className="panel-head"><h2>Grey market premium (GMP)</h2></div>
        <p className="notice">
          GMP is an unofficial, unregulated indication, not an exchange price
          or a reliable forecast. Filing Desk India does not publish GMP
          quotes or implied listing returns.
          {" "}
          <a href="https://www.sebi.gov.in/media-and-notifications/press-releases/nov-2026/advisory-regarding-unregulated-pre-listing-premium-often-called-as-grey-market-premium-gmp-for-upcoming-initial-public-offers-ipos-_105942.html" target="_blank" rel="noopener noreferrer">
            Read SEBI’s 23 November 2026 advisory ↗
          </a>
        </p>
      </section>
    </Section>
  );
}
