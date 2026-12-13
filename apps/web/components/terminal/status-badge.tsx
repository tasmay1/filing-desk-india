"use client";

import { useSyncExternalStore } from "react";
import { ShieldCheck, Radio, Clock3, AlertTriangle, Zap, Lock } from "lucide-react";

export type BadgeTone =
  | "live"
  | "verified"
  | "demo"
  | "delayed"
  | "tentative"
  | "warning"
  | "confirmed"
  | "breaking"
  | "unavailable"
  | "up"
  | "down"
  | "neutral";

export function StatusBadge({
  tone = "neutral",
  label,
  title,
}: {
  tone?: BadgeTone;
  label: string;
  title?: string;
}) {
  const Icon =
    tone === "verified" || tone === "confirmed"
      ? ShieldCheck
      : tone === "live"
        ? Radio
        : tone === "delayed" || tone === "tentative" || tone === "warning" || tone === "demo"
          ? Clock3
          : tone === "breaking"
            ? Zap
            : tone === "unavailable"
              ? Lock
              : null;

  return (
    <span className="fd-badge" data-tone={tone} title={title}>
      {Icon ? <Icon size={11} aria-hidden="true" /> : null}
      {tone === "live" && <i className="fd-live-dot" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}

function subscribeMinute(cb: () => void) {
  const id = setInterval(cb, 60000);
  return () => clearInterval(id);
}

const getMinuteSnapshot = () => Math.floor(Date.now() / 60000);

export function StaleWarning({
  observedAt,
  thresholdHours = 48,
  demo = false,
}: {
  observedAt?: string | null;
  thresholdHours?: number;
  demo?: boolean;
}) {
  const minuteBucket = useSyncExternalStore(
    subscribeMinute,
    getMinuteSnapshot,
    () => 0,
  );
  if (demo || !observedAt || minuteBucket === 0) return null;
  const ts = Date.parse(observedAt);
  if (!Number.isFinite(ts)) return null;
  const ageHours = (minuteBucket * 60000 - ts) / 3600000;
  if (ageHours <= thresholdHours) return null;
  const days = Math.floor(ageHours / 24);
  return (
    <span
      className="fd-badge"
      data-tone="tentative"
      title="Latest verified observation is older than the standard freshness window"
    >
      <AlertTriangle size={11} aria-hidden="true" />
      <span>{days >= 1 ? `${days}d old` : `${Math.floor(ageHours)}h old`}</span>
    </span>
  );
}
