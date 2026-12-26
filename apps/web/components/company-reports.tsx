import Link from "next/link";
import type { ReactNode } from "react";
import type { Filing } from "@filing-desk/shared";
import { ExternalLink } from "lucide-react";
import { TerminalPanel, PanelHead } from "@/components/terminal/panel";
import { label, safeUrl, shortDate } from "@/lib/format";

export type ReportLink = { title: string; note: string; href: string | undefined };

export function OfficialLinks({ links }: { links: ReportLink[] }) {
  const shown = links.filter((l) => safeUrl(l.href));
  if (!shown.length) return null;
  return (
    <ul className="company-links">
      {shown.map((l) => (
        <li key={l.title}>
          <a href={safeUrl(l.href)!} target="_blank" rel="noopener noreferrer">
            <span>
              <strong>{l.title}</strong>
              <small>{l.note}</small>
            </span>
            <ExternalLink size={14} role="img" aria-label="opens in a new tab" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** One section of a company page: the filings published here, then the official page. */
export function ReportSection({
  id,
  title,
  icon,
  filings,
  links = [],
  empty,
}: {
  id: string;
  title: string;
  icon: ReactNode;
  filings: Filing[];
  links?: ReportLink[];
  empty: string;
}) {
  const official = links.some((l) => safeUrl(l.href));
  return (
    <TerminalPanel id={id} ariaLabel={title} className="company-section">
      <PanelHead title={title} icon={icon} />
      {filings.length > 0 && (
        <ul className="fd-feed-list">
          {filings.map((f) => (
            <li key={f.id}>
              <Link href={"/filings/" + f.id} className="fd-feed-item">
                <div className="fd-feed-main">
                  <div className="fd-feed-meta">
                    <span>{shortDate(f.announced_at, true)}</span>
                    <span>{label(f.category)}</span>
                  </div>
                  <span className="fd-feed-title">{f.title}</span>
                  <span className="fd-feed-sub">{f.source?.name}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <OfficialLinks links={links} />
      {!filings.length && !official && (
        <p className="company-empty">{empty}</p>
      )}
    </TerminalPanel>
  );
}
