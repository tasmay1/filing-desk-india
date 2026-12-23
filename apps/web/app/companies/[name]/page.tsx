import Link from "next/link";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import {
  Building2,
  CalendarDays,
  Clock3,
  ExternalLink,
  FileText,
  Newspaper,
} from "lucide-react";
import { Section, DemoNotice } from "@/components/shell";
import { References } from "@/components/references";
import { TradingPanel } from "@/components/trading-panel";
import { CompanyMarketReference } from "@/components/market-references";
import { FollowCompany } from "@/components/personal";
import { Issuer } from "@/components/identity";
import {
  TerminalPanel,
  PanelHead,
  UnavailableModule,
} from "@/components/terminal/panel";
import { StatusBadge } from "@/components/terminal/status-badge";
import { CompanyNotesWidget } from "@/components/terminal/company-intel";
import { desk } from "@/lib/data";
import { companyIndex, companyIndexable, companyRecords } from "@/lib/companies";
import { canIndex } from "@/lib/config";
import {
  shortDate,
  ipoStatus,
  label,
  istTime,
  safeUrl,
  rupees,
  band,
} from "@/lib/format";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ name: string }> };

async function resolveCompany({ params }: Props) {
  const [data, route] = await Promise.all([desk(), params]);
  let requested: string;
  try {
    requested = decodeURIComponent(route.name);
  } catch {
    notFound();
  }
  const { names, keyOf } = companyIndex(data);
  const key = keyOf(requested);
  const name = names.get(key);
  if (!name) notFound();
  const path = "/companies/" + encodeURIComponent(key);
  // Older links used the full legal name or a symbol. Send them to the one page.
  if (requested !== key) permanentRedirect(path);
  return { data, name, path, records: companyRecords(data, name) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { name, path, records } = await resolveCompany(props);
  return {
    title: name + ": News, Filings & IPO",
    alternates: { canonical: path },
    robots: { index: canIndex() && companyIndexable(records), follow: canIndex() },
    description:
      name +
      ": latest news, corporate filings, IPO details and event timeline, with links to the original sources.",
  };
}

export default async function Company(props: Props) {
  const { data, name, records } = await resolveCompany(props);
  const demo = data.state === "demo";
  const { news: articles, filings, ipos: issues } = records;
  const companyEvents = data.events.filter((e) =>
    e.title.toLowerCase().includes(name.toLowerCase()),
  );

  const primarySymbol =
    filings.find((f) => f.symbol)?.symbol ??
    name
      .replace(/[^A-Za-z0-9]/g, "")
      .toUpperCase()
      .slice(0, 12);

  const corporateActions = filings.filter((f) =>
    [
      "dividend",
      "buyback",
      "stock_split",
      "bonus_issue",
      "acquisition",
      "merger",
      "board_meeting",
      "fundraising",
    ].includes(f.category),
  );

  const timeline = [
    ...articles.map((a) => ({
      id: "news-" + a.id,
      date: a.published_at,
      kind: "News",
      title: a.headline,
      href: "/news/" + a.slug,
      source: a.source?.name ?? "Published",
    })),
    ...filings.map((f) => ({
      id: "filing-" + f.id,
      date: f.announced_at,
      kind: label(f.category),
      title: f.title,
      href: "/filings/" + f.id,
      source: f.source?.name ?? "Filing",
    })),
    ...companyEvents.map((e) => ({
      id: "event-" + e.id,
      date: e.starts_at,
      kind: "Schedule",
      title: e.title,
      href: "/calendar?event=" + encodeURIComponent(e.id),
      source: e.source?.name ?? "Calendar",
    })),
  ].sort((a, b) => Date.parse(b.date) - Date.parse(a.date));

  const primaryIpo = issues[0];
  const financialTables = primaryIpo?.financials
    ? Object.entries(primaryIpo.financials).filter(
        ([, val]) => val && typeof val === "object",
      )
    : [];

  return (
    <Section
      active="/companies"
      title={name}
      parent={{ href: "/companies", title: "Company Intelligence" }}
      description="Unified issuer coverage, corporate announcements, chronological timeline, and official documents."
    >
      {demo && <DemoNotice />}

      <TerminalPanel ariaLabel="Company overview header" className="pad">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Issuer name={name} />
            <div>
              <h2 style={{ margin: "0 0 6px" }}>{name}</h2>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <StatusBadge tone="neutral" label={`Symbol: ${primarySymbol}`} />
                <StatusBadge
                  tone={demo ? "demo" : "verified"}
                  label={`${articles.length} News · ${filings.length} Filings · ${issues.length} IPO`}
                />
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <FollowCompany symbol={primarySymbol} demo={demo} />
          </div>
        </div>
        {primaryIpo?.description && (
          <p className="muted" style={{ marginTop: 12, marginBottom: 0, lineHeight: 1.6 }}>
            {primaryIpo.description}
          </p>
        )}
      </TerminalPanel>

      <TradingPanel
        placement="company"
        company={name}
        fallback={<CompanyMarketReference company={name} />}
      />

      <div className="two-columns">
        <div className="stack">
          <TerminalPanel ariaLabel="Chronological company timeline">
            <PanelHead
              title="Company Timeline"
              icon={<Clock3 size={15} />}
              badge={<StatusBadge tone="neutral" label={`${timeline.length} events`} />}
            />
            {timeline.length ? (
              <ul className="fd-feed-list">
                {timeline.map((item) => (
                  <li key={item.id}>
                    <Link href={item.href} className="fd-feed-item">
                      <div className="fd-feed-main">
                        <div className="fd-feed-meta">
                          <StatusBadge tone="neutral" label={item.kind} />
                          <span>
                            {shortDate(item.date, true)} · {istTime(item.date)} IST
                          </span>
                        </div>
                        <span className="fd-feed-title">{item.title}</span>
                        <span className="fd-feed-sub">{item.source}</span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="fd-panel-body">
                <UnavailableModule
                  title="No timeline events"
                  reason="News, corporate filings, and calendar events for this issuer will appear chronologically here."
                />
              </div>
            )}
          </TerminalPanel>

          {financialTables.length > 0 && (
            <TerminalPanel ariaLabel="Financial information">
              <PanelHead
                title="Reported Financial Information"
                icon={<Building2 size={15} />}
                badge={
                  <StatusBadge
                    tone={demo ? "demo" : "verified"}
                    label={demo ? "Demo" : "Prospectus"}
                  />
                }
              />
              <div className="table-scroll">
                <table className="table fd-table">
                  <thead>
                    <tr>
                      <th>Metric</th>
                      {Object.keys(
                        financialTables[0][1] as Record<string, unknown>,
                      ).map((yr) => (
                        <th key={yr} className="is-right">
                          {yr}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {financialTables.map(([metric, bucket]) => (
                      <tr key={metric}>
                        <td>{label(metric)}</td>
                        {Object.values(bucket as Record<string, unknown>).map(
                          (val, idx) => (
                            <td key={idx} className="is-right">
                              {String(val)}
                            </td>
                          ),
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TerminalPanel>
          )}

          {articles.length > 0 && (
            <TerminalPanel ariaLabel="Company news">
              <PanelHead title="Company News" icon={<Newspaper size={15} />} />
              <div className="fd-panel-body">
                <div className="list">
                  {articles.map((a) => (
                    <article key={a.id}>
                      <p>
                        {shortDate(a.published_at, true)} · {a.source?.name}
                      </p>
                      <h3>
                        <Link href={"/news/" + a.slug}>{a.headline}</Link>
                      </h3>
                      <p>{a.summary}</p>
                    </article>
                  ))}
                </div>
              </div>
            </TerminalPanel>
          )}

          {filings.length > 0 && (
            <TerminalPanel ariaLabel="Corporate filings">
              <PanelHead title="Corporate Filings" icon={<FileText size={15} />} />
              <div className="fd-panel-body">
                <div className="list">
                  {filings.map((f) => (
                    <article key={f.id}>
                      <p>
                        {shortDate(f.announced_at, true)} · {label(f.category)} ·{" "}
                        {f.source?.name}
                      </p>
                      <h3>
                        <Link href={"/filings/" + f.id}>{f.title}</Link>
                      </h3>
                    </article>
                  ))}
                </div>
              </div>
            </TerminalPanel>
          )}

          {issues.length > 0 && (
            <TerminalPanel ariaLabel="Public offers">
              <PanelHead title="Public Offers & IPO" icon={<CalendarDays size={15} />} />
              <div className="fd-panel-body">
                <div className="list">
                  {issues.map((i) => (
                    <article key={i.id}>
                      <h3>
                        <Link href={"/ipos/" + i.slug}>{i.company_name} IPO</Link>
                      </h3>
                      <p>
                        {ipoStatus(i.status)} · {band(i.price_low, i.price_high)} ·
                        Issue size {rupees(i.issue_size_rupees)} · {i.source?.name}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            </TerminalPanel>
          )}
        </div>

        <aside className="stack">
          <TerminalPanel ariaLabel="Corporate actions and investor relations">
            <PanelHead title={`Research & Investor Links`} />
            <div className="fd-panel-body">
              <div className="actions" style={{ marginTop: 0 }}>
                <Link href={"/news?company=" + encodeURIComponent(name)}>
                  Filter news
                </Link>
                <Link href={"/filings?company=" + encodeURIComponent(name)}>
                  Search filings
                </Link>
                {primaryIpo && safeUrl(primaryIpo.rhp_url) && (
                  <a
                    href={safeUrl(primaryIpo.rhp_url)!}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    RHP <ExternalLink size={12} />
                  </a>
                )}
                {primaryIpo && safeUrl(primaryIpo.source_url) && (
                  <a
                    href={safeUrl(primaryIpo.source_url)!}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Official source <ExternalLink size={12} />
                  </a>
                )}
              </div>
              {corporateActions.length > 0 && (
                <div style={{ marginTop: 12 }}>
                  <strong style={{ fontSize: 12 }}>Recent Corporate Actions</strong>
                  <ul className="bullets" style={{ marginTop: 6 }}>
                    {corporateActions.slice(0, 4).map((ca) => (
                      <li key={ca.id}>
                        <Link href={"/filings/" + ca.id} className="link">
                          {label(ca.category)}: {ca.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="note" style={{ marginBottom: 0 }}>
                Live share prices and trading signals are not available here.
              </p>
            </div>
          </TerminalPanel>

          <CompanyNotesWidget companyName={name} demo={demo} />

          {[...filings, ...issues]
            .filter((r) => r.document_references?.length)
            .slice(0, 3)
            .map((r) => (
              <References key={r.id} record={r} />
            ))}
        </aside>
      </div>
    </Section>
  );
}
