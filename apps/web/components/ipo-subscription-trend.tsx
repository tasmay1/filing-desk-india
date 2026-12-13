import type { Subscription } from "@filing-desk/shared";
import { istDate, istTime } from "@/lib/format";

export function SubscriptionTrend({ rows }: { rows: Subscription[] }) {
  const observations = rows.flatMap(row => row.total_multiple == null ? [] : [{
    time: Date.parse(row.observed_at),
    total: Number(row.total_multiple),
    at: row.observed_at,
  }]).filter(row => Number.isFinite(row.time) && Number.isFinite(row.total));
  if (observations.length < 2) return null;
  const first = observations[0], last = observations[observations.length - 1];
  const elapsed = last.time - first.time;
  if (elapsed <= 0) return null;
  const top = Math.max(1, ...observations.map(row => row.total));
  const points = observations.map(row =>
    `${10 + (row.time - first.time) / elapsed * 580},${142 - row.total / top * 128}`
  ).join(" ");

  return (
    <figure className="ipo-subscription-trend">
      <figcaption>Overall subscription over time</figcaption>
      <svg role="img" aria-label={`Subscription from ${first.total}× to ${last.total}× across ${observations.length} observations`}
        viewBox="0 0 600 152" width="600" height="152">
        <line x1="10" y1="142" x2="590" y2="142" stroke="var(--line)" />
        <polyline points={points} fill="none" stroke="var(--accent-primary)"
          strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="note">
        <span>{istDate(first.at)} · {istTime(first.at)} IST</span>
        <span>{istDate(last.at)} · {istTime(last.at)} IST</span>
      </div>
    </figure>
  );
}
