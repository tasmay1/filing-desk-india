import { previewFeatures } from "@/lib/capabilities";
import Link from "next/link";
import { Section } from "@/components/shell";
import { settings } from "@/lib/data";
import { rupees } from "@/lib/format";
export const dynamic = "force-dynamic";
export const metadata = {
  alternates: { canonical: "/premium" },
  title: "Filing Desk Pro",
  description: "Free access and membership availability.",
};
export default async function Page() {
  const { plans } = await settings();
  const preview = previewFeatures(
    process.env.DEPLOYMENT_STAGE,
    process.env.PREVIEW_FEATURES ?? "",
    true,
  );
  return (
    <Section
      active="/premium"
      title="Filing Desk Pro"
      description="All current public tools remain free."
    >
      {preview.pro && (
        <p className="notice">
          Included features ·{" "}
          {[
            preview.adFree && "Ad-free",
            preview.advancedAlerts && "Advanced alerts",
            preview.documentTools && "Document research",
          ]
            .filter(Boolean)
            .join(" · ")}{" "}
          · Live billing off
        </p>
      )}
      <div className="two-columns plans">
        <section className="panel pad">
          <span className="tag">Free</span>
          <h2 style={{ marginTop: 14 }}>Your daily market desk</h2>
          <p className="price">₹0</p>
          <ul className="bullets">
            <li>Financial news and corporate disclosures</li>
            <li>IPO dashboard and economic calendar</li>
            <li>All financial calculators</li>
            <li>Saved stories and watchlists</li>
          </ul>
          <div className="actions">
            <Link href="/calculators">Explore free calculators →</Link>
          </div>
        </section>
        <section className="panel pad pro-plan">
          <span className="tag">Filing Desk Pro</span>
          <h2 style={{ marginTop: 14 }}>Pro is unavailable</h2>
          <p className="price">
            {rupees(plans.monthly)}{" "}
            <small style={{ fontSize: 14 }}>per month</small>
          </p>
          <p>{rupees(plans.annual)} billed annually</p>
          <p className="notice">Proposed prices for testing only. No purchases or renewals are available.</p>
        </section>
      </div>
    </Section>
  );
}
