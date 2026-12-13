import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, AlertCircle, Lock } from "lucide-react";

export function TerminalPanel({
  children,
  className = "",
  id,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  ariaLabel?: string;
}) {
  return (
    <section
      id={id}
      aria-label={ariaLabel}
      className={`panel fd-panel ${className}`.trim()}
    >
      {children}
    </section>
  );
}

export function PanelHead({
  title,
  icon,
  href,
  linkLabel = "View all",
  badge,
  meta,
}: {
  title: string;
  icon?: ReactNode;
  href?: string;
  linkLabel?: string;
  badge?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <div className="panel-head fd-panel-head">
      <div className="fd-panel-title">
        <h2>
          {icon}
          <span>{title}</span>
        </h2>
        {badge}
      </div>
      <div className="fd-panel-actions">
        {meta}
        {href && (
          <Link href={href} className="fd-panel-more">
            <span>{linkLabel}</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}

export function UnavailableModule({
  title,
  reason,
  actionHref,
  actionLabel,
}: {
  title: string;
  reason: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="fd-unavailable" role="status">
      <Lock size={16} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>{reason}</p>
      </div>
      {actionHref && actionLabel && (
        <Link href={actionHref} className="button">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export function ErrorNotice({
  title = "Unable to load data",
  message,
}: {
  title?: string;
  message: string;
}) {
  return (
    <div className="fd-error" role="alert">
      <AlertCircle size={16} aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>{message}</p>
      </div>
    </div>
  );
}

export function SkeletonRows({ count = 4 }: { count?: number }) {
  return (
    <div className="fd-skeleton-list" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }, (_, i) => (
        <div className="fd-skeleton-row" key={i}>
          <span className="fd-skeleton-line wide" />
          <span className="fd-skeleton-line narrow" />
        </div>
      ))}
    </div>
  );
}
