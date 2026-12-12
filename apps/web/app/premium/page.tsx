import Link from "next/link";
import { Section } from "@/components/shell";
import { settings } from "@/lib/data";
import { money } from "@/lib/format";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Filing Desk Pro",
  description: "Compare free access and planned Filing Desk Pro features.",
};
export default async function Page() {
  const { plans } = await settings();
  return (
    <Section
      active="/premium"
      title="Filing Desk Pro"
      description="More context. Fewer distractions. Compare free access with the planned Pro experience."
    >
      <div className="two-columns">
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
            <Link href="/profile">Create an account</Link>
          </div>
        </section>
        <section className="panel pad">
          <span className="tag">Filing Desk Pro</span>
          <h2 style={{ marginTop: 14 }}>Go deeper into the details</h2>
          <p className="price">
            {money(plans.monthly)}{" "}
            <small style={{ fontSize: 14 }}>per month</small>
          </p>
          <p>{money(plans.annual)} billed annually</p>
          <ul className="bullets">
            <li>Advertisement-free experience</li>
            <li>Advanced historical IPO analytics</li>
            <li>Custom company filing alerts</li>
            <li>Personalized feeds and advanced filters</li>
            <li>Data exports where licensing permits</li>
          </ul>
          <p className="notice">
            Pro subscriptions are not yet available. Pricing is proposed and
            configurable. Checkout will be enabled after payment credentials and
            approvals are verified.
          </p>
        </section>
      </div>
    </Section>
  );
}
