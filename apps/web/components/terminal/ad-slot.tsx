import Link from "next/link";
import { Crown } from "lucide-react";

/**
 * Unobtrusive future placement slot for membership / sponsorship layout testing.
 * Live ads and payments remain strictly inactive per project rules.
 */
export function SponsorPlacement({
  placement,
}: {
  placement: "sidebar" | "inline" | "footer-article" | "banner";
}) {
  return (
    <aside
      className={`fd-ad-slot fd-ad-${placement}`}
      aria-label="Membership and future placement notice"
    >
      <div className="fd-ad-copy">
        <span className="fd-badge" data-tone="neutral">
          Reserved placement · Ads off
        </span>
        <p>
          Essential Indian market news, IPO schedules, corporate filings, economic calendars, and financial calculators remain free.
        </p>
      </div>
      <Link href="/premium" className="button">
        <Crown size={13} aria-hidden="true" /> Filing Desk Pro
      </Link>
    </aside>
  );
}
