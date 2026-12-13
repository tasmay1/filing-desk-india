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

export default async function Page() {
  const data = await desk();
  return (
    <Section
      active="/ipos"
      title="IPO Tracker"
      description="Follow mainboard and SME offers from opening through allotment and listing."
    >
      <DataState state={data.state} />
      <IpoDesk ipos={data.ipos} />
      {data.ipos.some((i) => i.source?.name === "The IPO List (theipolist.in)") && (
        <p className="muted">
          IPO data source:{" "}
          <a href="https://theipolist.in/ipo-data" target="_blank" rel="noopener noreferrer">
            The IPO List (theipolist.in)
          </a>.
        </p>
      )}
      {data.ipos.length === 0 && (
        <section className="panel pad">
          <h2>External IPO reference</h2>
          <p>While our verified IPO coverage is unavailable, consult the independent public dataset below. Its figures are not verified by Filing Desk India; confirm offer terms with the official issuer documents before applying.</p>
          <a href="https://theipolist.in/ipo-data" target="_blank" rel="noopener noreferrer">
            The IPO List (theipolist.in) ↗
          </a>
        </section>
      )}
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
