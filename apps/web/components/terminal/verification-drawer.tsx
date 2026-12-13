"use client";

import { useState } from "react";
import { ShieldCheck, ExternalLink, Clock3, FileText, ChevronDown, AlertTriangle, Copy, Check } from "lucide-react";
import { istTime, shortDate, safeUrl } from "@/lib/format";
import { StatusBadge, StaleWarning } from "./status-badge";

export type TrustMetadata = {
  sourceName?: string | null;
  sourceUrl?: string | null;
  publishedAt?: string | null;
  verifiedAt?: string | null;
  updatedAt?: string | null;
  correctionNote?: string | null;
  freshnessLabel?: string;
  demo?: boolean;
  citationTitle?: string;
};

function formatIst(value?: string | null) {
  if (!value) return "Unavailable";
  const ts = Date.parse(value);
  if (!Number.isFinite(ts)) return "Unavailable";
  return `${shortDate(value, true)} · ${istTime(value)} IST`;
}

export function SourceTrustBar({
  meta,
  compact = false,
}: {
  meta: TrustMetadata;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const verified = Boolean(!meta.demo && meta.verifiedAt && Number.isFinite(Date.parse(meta.verifiedAt)));
  const cleanUrl = safeUrl(meta.sourceUrl);

  async function copyCitation() {
    const parts = [
      meta.citationTitle || "Filing Desk India record",
      meta.sourceName ? `Source: ${meta.sourceName}` : null,
      meta.verifiedAt && !meta.demo ? `Verified: ${formatIst(meta.verifiedAt)}` : null,
      cleanUrl || (typeof window !== "undefined" ? window.location.href : null),
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(parts.join(" | "));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={`fd-trust-wrap ${compact ? "is-compact" : ""}`}>
      <div className="fd-trust-bar">
        <div className="fd-trust-badges">
          {meta.demo ? (
            <StatusBadge tone="demo" label="Demo example" />
          ) : verified ? (
            <StatusBadge tone="verified" label="Verified" />
          ) : (
            <StatusBadge tone="tentative" label="Unverified" />
          )}
          {meta.freshnessLabel && (
            <StatusBadge tone="neutral" label={meta.freshnessLabel} />
          )}
          <StaleWarning observedAt={meta.verifiedAt || meta.publishedAt} demo={meta.demo} />
          {meta.correctionNote && (
            <StatusBadge tone="warning" label="Correction issued" />
          )}
        </div>
        <div className="fd-trust-actions">
          <button
            type="button"
            className="fd-trust-btn"
            onClick={copyCitation}
            aria-label="Copy source citation"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            <span>{copied ? "Copied" : "Cite"}</span>
          </button>
          <button
            type="button"
            className="fd-trust-btn"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <ShieldCheck size={13} />
            <span>Verification</span>
            <ChevronDown
              size={13}
              style={{
                transform: open ? "rotate(180deg)" : undefined,
                transition: "transform 150ms ease",
              }}
            />
          </button>
        </div>
      </div>

      {open && (
        <div className="fd-trust-drawer" role="region" aria-label="Source and verification details">
          <dl className="fd-trust-grid">
            <div>
              <dt>Original source</dt>
              <dd>{meta.sourceName || "Source attribution pending"}</dd>
            </div>
            <div>
              <dt>Published (IST)</dt>
              <dd>{formatIst(meta.publishedAt)}</dd>
            </div>
            <div>
              <dt>Last verified (IST)</dt>
              <dd>{meta.demo ? "Illustrative development record" : formatIst(meta.verifiedAt)}</dd>
            </div>
            <div>
              <dt>Last material update</dt>
              <dd>{formatIst(meta.updatedAt || meta.publishedAt)}</dd>
            </div>
          </dl>
          {meta.correctionNote && (
            <div className="fd-trust-correction">
              <AlertTriangle size={14} aria-hidden="true" />
              <span>
                <strong>Correction history:</strong> {meta.correctionNote}
              </span>
            </div>
          )}
          <div className="fd-trust-links">
            {cleanUrl ? (
              <a
                href={cleanUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link"
              >
                <FileText size={13} /> Official source document <ExternalLink size={12} />
              </a>
            ) : (
              <span className="muted">
                <Clock3 size={12} /> No external document link attached to this record.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
