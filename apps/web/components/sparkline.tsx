import { useId } from "react";
import type { Series } from "@/lib/markets";
import { coordinates } from "@/lib/markets";
export function Sparkline({ series }: { series: Series }) {
  const id = useId();
  if (series.points.length < 2) return null;
  const line = coordinates(series.points, 78, 24)
    .map(({ x, y }) => x.toFixed(1) + "," + (y + 2).toFixed(1))
    .join(" ");
  return (
    <svg
      viewBox="0 0 78 32"
      width="70"
      height="32"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="spark"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".32" />
          <stop stopColor="currentColor" offset="1" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={"0,32 " + line + " 78,32"} fill={"url(#" + id + ")"} />
      <polyline
        points={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
