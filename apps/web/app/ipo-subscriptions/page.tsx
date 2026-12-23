import type { Metadata } from "next";
import { Section } from "@/components/shell";
import { IpoSubscriptionDashboard } from "@/components/ipo-subscription-dashboard";
import { desk, subscriptionDashboard } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "IPO Subscription Status by Category",
  description:
    "IPO subscription status by category: retail, QIB and NII bidding multiples with the source and time of each observation in IST.",
  alternates: { canonical: "/ipo-subscriptions" },
};
export default async function Page({ searchParams }: { searchParams: Promise<{ segment?: string; status?: string }> }) {
  const query = await searchParams;
  const segment = ["mainboard", "sme"].includes(query.segment ?? "") ? query.segment! : "all";
  const status = ["open", "upcoming", "closed", "listed"].includes(query.status ?? "") ? query.status! : "all";
  const [data, subscriptions] = await Promise.all([desk(), subscriptionDashboard()]);
  return <Section active="/ipos" title="IPO Subscription Tracker" parent={{ href: "/ipos", title: "IPO Tracker" }} description="Category-level bidding snapshots with source attribution and IST update times.">
    <IpoSubscriptionDashboard ipos={data.ipos} rows={subscriptions.rows} history={subscriptions.history} enabled={subscriptions.enabled} segment={segment} status={status} />
  </Section>;
}
