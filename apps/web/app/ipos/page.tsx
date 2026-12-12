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

// Editorial link directory only: no reproduced offer document contents,
// unlicensed exchange data, or unverified database records are exposed.
// Status groupings are a dated, independently checked snapshot, not live data.
const groups = [
  {
    label: "Open as of 13 December 2026",
    entries: [
      ["Oravel Stays (OYO)", "dec-2026/oravel-stays-limited-rhp_106105.html", "Offer documents"],
      ["Atomberg Technologies", "dec-2026/atomberg-technologies-limited-rhp_91873.html", "Offer documents"],
      ["Social Worth Technologies (Fibe)", "dec-2026/social-worth-technologies-limited-rhp_106126.html", "Offer documents"],
      ["Lalbaba Engineering", "sep-2026/lalbaba-engineering-limited-addendum-to-drhp_105062.html", "Earlier draft addendum"],
      ["Govindah Nutrition", "dec-2026/govindah-nutrition-limited_106135.html", "Offer document"],
    ],
  },
  {
    label: "Upcoming as of 13 December 2026",
    entries: [
      ["Svatantra Microfin", "dec-2026/svatantra-microfin-limited-rhp_106218.html", "Offer documents"],
      ["Sillverton Industries", "dec-2026/sillverton-industries-limited-rhp_106247.html", "Offer documents"],
      ["APPL Containers", "dec-2026/appl-containers-limited-rhp_106220.html", "Offer documents"],
    ],
  },
  {
    label: "Recently closed",
    entries: [
      ["Veritas Finance", "dec-2026/veritas-finance-limited-rhp_106210.html", "Offer document"],
      ["InCred Holdings", "sep-2026/incred-holdings-limited-corrigendum-to-udrhp_104399.html", "Earlier draft corrigendum"],
      ["Mehta Hitech Industries", "dec-2026/mehta-hitech-industries-limited-rhp_82713.html", "Offer documents"],
      ["Gujarat Victory Forgings", "dec-2026/gujarat-victory-forgings-limited-prospectus_106154.html", "Prospectus"],
      ["Aditya Creative Ornaments", "dec-2026/aditya-creative-ornaments-limited_106173.html", "Offer document"],
    ],
  },
  {
    label: "Recent listings",
    entries: [
      ["TMC Transformers (India)", "nov-2026/tmc-transformers-india-limited-rhp_103902.html", "Offer documents"],
      ["Travelstack Tech", "nov-2026/travelstack-tech-limited-rhp_103325.html", "Offer documents"],
      ["Integris Medtech", "dec-2026/integris-medtech-limited-prospectus_106166.html", "Prospectus"],
      ["Encube Ethicals", "dec-2026/encube-ethicals-limited-prospectus_106128.html", "Prospectus"],
    ],
  },
];

const snapshotDetails: Record<string, [string, string, string, string]> = {
  "Oravel Stays (OYO)": ["11–15 Dec","₹12–13","1,153","18 Dec"],
  "Atomberg Technologies": ["11–15 Dec","₹120–127","118","18 Dec"],
  "Social Worth Technologies (Fibe)": ["10–14 Dec","₹170–179","83","17 Dec"],
  "Lalbaba Engineering": ["10–14 Dec","₹400–422","35","17 Dec"],
  "Govindah Nutrition": ["11–15 Dec","₹169–178","800","18 Dec"],
  "Svatantra Microfin": ["16–18 Dec","—","—","23 Dec"],
  "Sillverton Industries": ["16–18 Dec","—","—","23 Dec"],
  "APPL Containers": ["17–21 Dec","—","—","24 Dec"],
  "Veritas Finance": ["9–11 Dec","₹333–351","42","16 Dec"],
  "InCred Holdings": ["9–11 Dec","₹123–130","115","16 Dec"],
  "Mehta Hitech Industries": ["8–10 Dec","₹225–240","60","15 Dec"],
  "Gujarat Victory Forgings": ["7–9 Dec","₹142–152","98","14 Dec"],
  "Aditya Creative Ornaments": ["9–11 Dec","₹101–106","1,200","16 Dec"],
  "TMC Transformers (India)": ["4–8 Dec","₹611–642","23","11 Dec"],
  "Travelstack Tech": ["4–8 Dec","₹166–175","85","11 Dec"],
  "Integris Medtech": ["4–8 Dec","₹450–473","31","11 Dec"],
  "Encube Ethicals": ["3–7 Dec","₹625–657","22","10 Dec"],
};

function OfficialDocumentDirectory() {
  return (
    <div className="stack">
      <section className="panel">
        <div className="panel-head">
          <h2>IPO editorial snapshot and document directory</h2>
        </div>
        <p className="notice">
          Selected issues cross-checked against public reporting on 13 December 2026 (IST). This is a dated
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
                    <td>{company}</td>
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
      {data.ipos.length > 0 ? <IpoDesk ipos={data.ipos} /> : <OfficialDocumentDirectory />}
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
