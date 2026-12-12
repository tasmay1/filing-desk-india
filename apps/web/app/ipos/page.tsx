import { isDemo } from "@/lib/demo";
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
  const SnapshotTracker =
    isDemo() && process.env.IPO_SNAPSHOT_REVIEW === "true"
      ? (await import("@/components/ipo-snapshot-tracker")).SnapshotTracker
      : null;
  return (
    <Section
      active="/ipos"
      title="IPO Tracker"
      description="Follow mainboard and SME offers from opening through allotment and listing."
    >
      <DataState state={data.state} />
      <IpoDesk ipos={data.ipos} />
      {SnapshotTracker && <SnapshotTracker />}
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
