"use client";
import { useState } from "react";
import { Zap, X, ArrowRight } from "lucide-react";
import Link from "next/link";
export function Breaking({
  headline,
  href,
}: {
  headline: string;
  href: string;
}) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div className="breaking">
      <strong>
        <Zap size={14} fill="currentColor" /> Breaking
      </strong>
      <Link href={href}>
        <span>{headline}</span> <ArrowRight size={15} />
      </Link>
      <button
        className="icon-button"
        aria-label="Dismiss breaking banner"
        onClick={() => setHidden(true)}
      >
        <X size={16} />
      </button>
    </div>
  );
}
