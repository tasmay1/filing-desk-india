import Link from "next/link";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import {
  BookOpen,
  Building2,
  CalendarDays,
  ChartNoAxesColumn,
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
} from "@/components/terminal/panel";
import { StatusBadge } from "@/components/terminal/status-badge";
import { CompanyNotesWidget } from "@/components/terminal/company-intel";
import { companyHistory, companyTagDesk, desk } from "@/lib/data";
import {
  companyIndex,
  companyIndexable,
  companyKey,
  companyRecords,
  filingGroups,
  profileIndexable,
} from "@/lib/companies";
import { companyProfiles } from "@/lib/company-profiles";
import { incorporated, listedAsOf, listedCompanies } from "@/lib/listed";
import { companyReports, reportsAsOf } from "@/lib/company-reports";
import { AnnualList, OfficialLinks, QuarterList, ReportSection } from "@/components/company-reports";
import { companyFigures } from "@/lib/company-figures";
import { KeyNumbers } from "@/components/company-figures";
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
  const [data, tags, route] = await Promise.all([desk(), companyTagDesk(), params]);
  let requested: string;
  try {
    requested = decodeURIComponent(route.name);
  } catch {
    notFound();
  }
  const { names, keyOf } = companyIndex({ ...tags, ipos: data.ipos }, companyProfiles);
  const key = keyOf(requested);
  const listed = listedCompanies.get(key);
  const name = names.get(key) ?? listed?.name;
  if (!name) notFound();
  const path = "/companies/" + encodeURIComponent(key);
  // Older links used the full legal name or a symbol. Send them to the one page.
  if (requested !== key) permanentRedirect(path);
  const named = companyRecords({ ...tags, ipos: data.ipos }, name, companyProfiles);
  return {
    data,
    name,
    path,
    listed,
    records: { ...(await companyHistory(data, named)), ipos: named.ipos },
    profile: companyProfiles.find((p) => companyKey(p.name) === key),
  };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { name, path, records, profile } = await resolveCompany(props);
  return {
    title: name + (profile ? ": Results, Annual Reports & News" : ": News, Filings & IPO"),
    alternates: { canonical: path },
    robots: { index: canIndex() && (companyIndexable(records) || profileIndexable(profile, companyReports, companyFigures)), follow: canIndex() },
    description:
      name +
      (profile
        ? " (" + profile.symbol + "): latest news, filings, quarterly results, annual reports and official investor relations pages in one place."
        : ": latest news, corporate filings, IPO details and event timeline, with links to the original sources."),
  };
}

export default async function Company(props: Props) {
  const { data, name, records, profile, listed } = await resolveCompany(props);
  const demo = data.state === "demo";
  const { news: articles, filings, ipos: issues } = records;
  const companyEvents = data.events.filter((e) =>
    e.title.toLowerCase().includes(name.toLowerCase()),
  );

  const symbol = profile?.symbol ?? filings.find((f) => f.symbol)?.symbol;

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

  const groups = filingGroups(filings);
  const links = profile?.links;
  const reports = profile && companyReports[profile.symbol];
  const figures = profile && companyFigures[profile.symbol];
  const relations = Boolean(links?.investorHome || links?.shareholding);
  // A section appears once it has a filing or an official link.
  const show = {
    results: groups.results.length > 0 ||
      Boolean(links?.results || links?.presentations || links?.earningsCalls),
    annual: groups.annual.length > 0 || Boolean(links?.annualReports || links?.secAnnual),
    filings: groups.other.length > 0 || Boolean(links?.announcements || links?.secReports),
  };
  const nothingYet = !articles.length && !filings.length && !issues.length && !links;
  const jump = [
    ...(figures ? [{ id: "key-numbers", title: "Key numbers", count: 0 }] : []),
    ...(articles.length ? [{ id: "news", title: "News", count: articles.length }] : []),
    ...(show.results ? [{ id: "results", title: "Quarterly results", count: groups.results.length }] : []),
    ...(show.annual ? [{ id: "annual-reports", title: "Annual reports", count: groups.annual.length }] : []),
    ...(show.filings ? [{ id: "filings", title: "Filings", count: groups.other.length }] : []),
    ...(relations ? [{ id: "investor-relations", title: "Investor relations", count: 0 }] : []),
    ...(listed ? [{ id: "details", title: "Company details", count: 0 }] : []),
    ...(issues.length ? [{ id: "ipo", title: "IPO", count: 0 }] : []),
  ];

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
      parent={{ href: "/companies", title: "Companies" }}
      description="News, filings, results, annual reports and investor relations in one place."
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
                {symbol && <StatusBadge tone="neutral" label={symbol} />}
                {profile && <StatusBadge tone="neutral" label={profile.sector} />}
              </div>
            </div>
          </div>
        </div>
        {profile && (
          <p className="muted" style={{ marginTop: 12, marginBottom: 0, lineHeight: 1.6 }}>
            {profile.about}
          </p>
        )}
        {!profile && primaryIpo?.description && (
          <p className="muted" style={{ marginTop: 12, marginBottom: 0, lineHeight: 1.6 }}>
            {primaryIpo.description}
          </p>
        )}
      </TerminalPanel>

      {jump.length > 1 && <nav className="company-jump" aria-label="On this page">
        {jump.map((j) => (
          <a key={j.id} href={"#" + j.id}>
            {j.title}
            {j.count > 0 && <span>{j.count}</span>}
          </a>
        ))}
      </nav>}

      <TradingPanel
        placement="company"
        company={name}
        fallback={<CompanyMarketReference company={name} />}
      />

      <div className="two-columns">
        <div className="stack">
          {figures && <KeyNumbers data={figures} />}
          {articles.length > 0 && <TerminalPanel id="news" ariaLabel="Company news" className="company-section">
            <PanelHead title="News" icon={<Newspaper size={15} />} />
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
          </TerminalPanel>}
          {nothingYet && (
            <TerminalPanel ariaLabel="Coverage">
              <PanelHead title="News and filings" icon={<Newspaper size={15} />} />
              <p className="company-empty">
                Nothing published about {name} yet. Stories, results and filings appear here as they are published.
              </p>
            </TerminalPanel>
          )}

          {show.results && (
          <ReportSection
            id="results"
            title="Quarterly results"
            icon={<ChartNoAxesColumn size={15} />}
            filings={groups.results}
            links={[
              {
                title: "All quarterly results",
                note: "Company website",
                href: links?.results,
              },
              {
                title: "Investor presentations",
                note: "Company website",
                href: links?.presentations,
              },
              {
                title: "Earnings calls and transcripts",
                note: "Company website",
                href: links?.earningsCalls,
              },
            ]}
          >
            {reports && reports.quarters.length > 0 && <QuarterList quarters={reports.quarters} />}
          </ReportSection>
          )}

          {show.annual && (
          <ReportSection
            id="annual-reports"
            title="Annual reports"
            icon={<BookOpen size={15} />}
            filings={groups.annual}
            links={[
              {
                title: "All annual reports",
                note: "Company website",
                href: links?.annualReports,
              },
              {
                title: "Annual reports filed in the US (Form 20-F)",
                note: "SEC EDGAR",
                href: links?.secAnnual,
              },
            ]}
          >
            {reports && <AnnualList annual={reports.annual} />}
          </ReportSection>
          )}

          {show.filings && (
          <ReportSection
            id="filings"
            title="Filings and announcements"
            icon={<FileText size={15} />}
            filings={groups.other}
            links={[
              {
                title: "Announcements and disclosures",
                note: "Company website",
                href: links?.announcements,
              },
              {
                title: "Reports filed in the US (Form 6-K)",
                note: "SEC EDGAR",
                href: links?.secReports,
              },
            ]}
          />
          )}

          {issues.length > 0 && (
            <TerminalPanel id="ipo" ariaLabel="Public offers" className="company-section">
              <PanelHead title="IPO" icon={<CalendarDays size={15} />} />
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

          {/* News and filings are listed above; a timeline adds something only with scheduled dates. */}
          {companyEvents.length > 0 && (
          <TerminalPanel ariaLabel="Chronological company timeline">
            <PanelHead
              title="Timeline"
              icon={<Clock3 size={15} />}
              badge={<StatusBadge tone="neutral" label={`${timeline.length} events`} />}
            />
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
          </TerminalPanel>
          )}
        </div>

        <aside className="stack">
          {profile && (
            <TerminalPanel ariaLabel="Similar companies">
              <PanelHead title="Similar companies" icon={<Building2 size={15} />} />
              <ul className="company-links">
                {profile.similar.map((other) => (
                  <li key={other}>
                    <Link href={"/companies/" + encodeURIComponent(companyKey(other))} prefetch={false}>
                      <strong>{other}</strong>
                    </Link>
                  </li>
                ))}
              </ul>
            </TerminalPanel>
          )}
          {links && relations && (
            <TerminalPanel
              id="investor-relations"
              ariaLabel="Investor relations"
              className="company-section"
            >
              <PanelHead title="Investor relations" icon={<Building2 size={15} />} />
              <OfficialLinks
                links={[
                  { title: "Investor relations home", note: "Company website", href: links.investorHome },
                  { title: "Shareholding pattern", note: "Company website", href: links.shareholding },
                ]}
              />
              <p className="company-empty">
                Reports open on the official sites.{reports && <> List checked {shortDate(reportsAsOf + "T00:00:00Z", true)}.</>} Filing Desk India is not affiliated with {name}.
              </p>
            </TerminalPanel>
          )}
          <TerminalPanel ariaLabel="Corporate actions and investor relations">
            <PanelHead title="Search this company" />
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

          {listed && (
            <TerminalPanel id="details" ariaLabel="Company details" className="company-section">
              <PanelHead title="Company details" icon={<Building2 size={15} />} />
              <dl className="company-facts">
                {[
                  ["Registered name", listed.name],
                  ["Registration", listed.cin ? "Listed company" : "Created by an Act of Parliament"],
                  ["CIN", listed.cin],
                  ["Incorporated", incorporated(listed.cin)],
                  ["Registered office", [listed.city, listed.state].filter((v, i, all) => v && all.indexOf(v) === i).join(", ")],
                  ["LEI", listed.lei],
                ]
                  .filter(([, value]) => value)
                  .map(([term, value]) => (
                    <div key={term}>
                      <dt>{term}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
              </dl>
              <p className="company-empty">
                From the{" "}
                <a className="link" href={"https://search.gleif.org/#/record/" + listed.lei} target="_blank" rel="noopener noreferrer">
                  GLEIF register
                </a>
                , {shortDate(listedAsOf + "T00:00:00Z", true)}. A company can keep a listed registration after leaving an exchange.
              </p>
            </TerminalPanel>
          )}

          {/* Never guess a symbol: a wrong one would follow another company. */}
          {symbol && (
          <TerminalPanel ariaLabel="Follow this company">
            <PanelHead title="Follow this company" />
            <div className="fd-panel-body">
              <FollowCompany symbol={symbol} demo={demo} />
            </div>
          </TerminalPanel>
          )}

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
