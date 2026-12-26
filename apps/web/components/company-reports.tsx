import Link from "next/link";
import type { ReactNode } from "react";
import type { Filing } from "@filing-desk/shared";
import { ExternalLink } from "lucide-react";
import { TerminalPanel, PanelHead } from "@/components/terminal/panel";
import { label, safeUrl, shortDate } from "@/lib/format";
import type { CompanyReports } from "@/lib/company-reports";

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

const Pdf = ({ href, name, children }: { href: string; name: string; children: ReactNode }) => (
  <a href={safeUrl(href)!} target="_blank" rel="noopener noreferrer" aria-label={name + " (PDF, opens in a new tab)"}>
    {children}
  </a>
);

/** The latest four quarters stay open; earlier ones fold away. */
export function QuarterList({ quarters }: { quarters: CompanyReports["quarters"] }) {
  const rows = (list: CompanyReports["quarters"]) => (
    <ul className="company-reports">
      {list.map(([period, files]) => (
        <li key={period}>
          <strong>{period}</strong>
          <span>
            {Object.entries(files).map(([kind, href]) => (
              <Pdf key={kind} href={href} name={`${period} ${kind.toLowerCase()}`}>{kind}</Pdf>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      {rows(quarters.slice(0, 4))}
      {quarters.length > 4 && (
        <details className="company-earlier">
          <summary>Earlier quarters</summary>
          {rows(quarters.slice(4))}
        </details>
      )}
    </>
  );
}

export function AnnualList({ annual }: { annual: CompanyReports["annual"] }) {
  return (
    <ul className="company-years">
      {annual.map(([period, href]) => (
        <li key={period}>
          <Pdf href={href} name={`${period} annual report`}>{period}</Pdf>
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
  children,
}: {
  id: string;
  title: string;
  icon: ReactNode;
  filings: Filing[];
  links?: ReportLink[];
  children?: ReactNode;
}) {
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
      {children}
      <OfficialLinks links={links} />
    </TerminalPanel>
  );
}
