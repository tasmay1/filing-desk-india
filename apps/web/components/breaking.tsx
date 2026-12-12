"use client";
import { useState } from "react";
import { Zap, X, ArrowRight } from "lucide-react";
import Link from "next/link";
export function Breaking({
  headline,
  href,
  demo,
}: {
  headline?: string;
  href?: string;
  demo: boolean;
}) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className="breaking">
      <strong>
        <Zap size={13} fill="currentColor" /> Breaking desk
      </strong>
      <p>
        {headline
          ? (demo ? "Sample alert · " : "") + headline
          : "Breaking alerts will appear here when an authorized feed is connected."}
      </p>
      <Link href={href ?? "/news"}>
        {headline ? "Read briefing" : "News desk"}
        <ArrowRight size={13} />
      </Link>
      <button
        className="icon-button"
        aria-label="Dismiss breaking banner"
        onClick={() => setHidden(true)}
      >
        <X size={15} />
      </button>
    </div>
  );
}
