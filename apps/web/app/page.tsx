import { Suspense } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  BookOpenText,
  CalendarDays,
  ChartNoAxesCombined,
  Clock3,
  FileText,
  Radar,
  Sun,
} from "lucide-react";
import { snapshotEntries, snapshotHref } from "@/lib/ipo-snapshot";
import { TradingPanel } from "@/components/trading-panel";
import { MarketReferences, MarketWatchLinks } from "@/components/market-references";
import { Brand } from "@/components/header";
import { isBeta } from "@/lib/config";
import { Shell, DemoNotice } from "@/components/shell";
import { Breaking } from "@/components/breaking";
import { Featured } from "@/components/featured";
import { Issuer, DateTile } from "@/components/identity";
import { Sparkline } from "@/components/sparkline";
import { desk, subscriptionDashboard } from "@/lib/data";
import { seriesFor, change, quoteNumber } from "@/lib/markets";
import {
  istTime,
  band,
  ipoStatus,
  label,
  istDate,
  shortDate,
} from "@/lib/format";
import {
  TerminalPanel,
  PanelHead,
  UnavailableModule,
  SkeletonRows,
} from "@/components/terminal/panel";
import { StatusBadge } from "@/components/terminal/status-badge";
import {
  BenchmarkChartWidget,
  MarketBreadthHeatmapWidget,
  WatchlistSnapshotWidget,
  SinceLastVisitWidget,
  PopularCalculatorsWidget,
} from "@/components/terminal/home-widgets";

export const metadata = { alternates: { canonical: "/" } };
export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      {isBeta() && (
        <link
          rel="preload"
          href="/images/mumbai-compact.avif"
          as="image"
          type="image/avif"
          media="(max-width: 850px)"
          fetchPriority="high"
        />
      )}
      <Suspense
        fallback={
          <div className="home-launch" aria-busy="true">
            <div className="site-header fd-header">
              <div className="width header-inner">
                <Brand />
              </div>
            </div>
            <div className="ticker fd-ticker">
              <div className="width ticker-inner" role="status">
                Loading terminal…
              </div>
            </div>
            <div className="width fd-home">
              <div className="fd-terminal-grid">
                <div className="fd-col-left">
                  <div className="panel fd-panel">
                    <SkeletonRows count={5} />
                  </div>
                </div>
                <div className="fd-col-center">
                  <div className="panel fd-panel">
                    <SkeletonRows count={5} />
                  </div>
                </div>
                <div className="fd-col-right">
                  <div className="panel fd-panel">
                    <SkeletonRows count={5} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        }
      >
        <HomeContent />
      </Suspense>
    </>
  );
}

async function HomeContent() {
  const [data, subscription] = await Promise.all([desk(), subscriptionDashboard(false)]);
  const subscriptionLeaders = subscription.rows.filter(row => row.ipo?.status === "open" && row.total_multiple != null)
    .sort((a,b) => Number(b.total_multiple) - Number(a.total_multiple)).slice(0, 3);
  const demo = data.state === "demo";
  const now = new Date();
  const today = istDate(now.toISOString());

  const breaking = data.news.find((a) => a.is_breaking && !a.is_sponsored);
  const featured = data.news
    .filter(
      (a) =>
        (data.news.length === 1 || a.id !== breaking?.id) && !a.is_sponsored,
    )
    .slice(0, 3);

  const allSeries = seriesFor(data.quotes);
  const tickerQuotes = allSeries.slice(0, 12);
  const niftySeries =
    allSeries.find((s) => s.last.symbol === "NIFTY") ?? allSeries[0];

  const events = data.events
    .filter(
      (e) => demo || Date.parse(e.ends_at ?? e.starts_at) >= now.getTime(),
    )
    .slice(0, 4);

  const todayEvents = data.events.filter(
    (e) => istDate(e.starts_at) === today,
  );
  const activeIpos = data.ipos.filter((i) =>
    ["open", "closing", "upcoming"].includes(i.status),
  );

  const ipoSnapshot = (demo ? snapshotEntries : [])
    .filter((_, index) => index < 4)
    .map((entry) => ({
      name: entry.company,
      detail: `${entry.details[0]} · ${entry.details[1]}`,
      state: entry.group.startsWith("Open")
        ? "Open"
        : entry.group.startsWith("Upcoming")
          ? "Upcoming"
          : entry.group.startsWith("Recently")
            ? "Closed"
            : "Listing",
    }));

  const featuredIpos = data.ipos.slice(0, 4);
  const ipoRows = featuredIpos.length
    ? featuredIpos.map((i) => ({
        key: i.id,
        href: "/ipos/" + i.slug,
        left: <Issuer name={i.company_name} />,
        title: i.company_name,
        sub: `${i.segment === "sme" ? "SME" : "Mainboard"} · ${band(i.price_low, i.price_high)}`,
        right: (
          <span className="tag" data-kind={i.status}>
            {i.status === "listed" ? "Listed" : ipoStatus(i.status)}
          </span>
        ),
      }))
    : ipoSnapshot.map((i) => ({
        key: i.name,
        href: snapshotHref(i.name),
        left: <Issuer name={i.name} />,
        title: i.name,
        sub: i.detail,
        right: <span className="tag">{i.state}</span>,
      }));

  const topStories = data.news
    .filter((a) => a.id !== featured[0]?.id || data.news.length === 1)
    .slice(0, 5);

  const recentFilings = data.filings.slice(0, 5);

  const researchItems = [
    ...data.ipos
      .filter((i) => i.rhp_url || i.drhp_url)
      .slice(0, 2)
      .map((i) => ({
        key: "ipo-" + i.id,
        title: `${i.company_name} Prospectus`,
        sub: i.rhp_url ? "RHP available" : "DRHP available",
        href: "/ipos/" + i.slug,
        kind: "Prospectus",
      })),
    ...data.filings.slice(0, 2).map((f) => ({
      key: "filing-" + f.id,
      title: `${f.company_name}: ${f.title}`,
      sub: label(f.category),
      href: "/filings/" + f.id,
      kind: "Filing",
    })),
  ].slice(0, 4);

  return (
    <Shell active="/">
      <h1 className="sr-only">Filing Desk India</h1>

      <TradingPanel
        placement="ticker"
        fallback={
          <section className="ticker fd-ticker" aria-label="Market snapshot">
            <div className="width ticker-inner">
              <Link href="/markets" className="ticker-title">
                <span>
                  <Activity size={15} aria-hidden="true" /> Markets{" "}
                  <ArrowUpRight size={12} aria-hidden="true" />
                </span>
                <small>
                  {demo
                    ? "Demo data"
                    : tickerQuotes.length
                      ? "Verified quotes · IST"
                      : "External links"}
                </small>
              </Link>
              <div className="ticker-quotes" tabIndex={0} role="region" aria-label="Scrollable market watch">
                {tickerQuotes.map((s) => {
                  const q = s.last;
                  return (
                    <Link
                      prefetch={false}
                      className="quote"
                      key={q.symbol}
                      href={"/markets?symbol=" + encodeURIComponent(q.symbol)}
                      data-trend={Number(q.change_percent) < 0 ? "down" : "up"}
                    >
                      <div>
                        <small>{q.display_name}</small>
                        <p>
                          <strong>{quoteNumber(q.value)}</strong>
                          <span>{change(q.change_percent)}</span>
                        </p>
                        {!demo && (
                          <small className="q-time">
                            {label(q.frequency)} · {shortDate(q.observed_at)}{" "}
                            {istTime(q.observed_at)} IST
                          </small>
                        )}
                      </div>
                      <Sparkline series={s} />
                    </Link>
                  );
                })}
                {!tickerQuotes.length && <MarketWatchLinks />}
              </div>
            </div>
          </section>
        }
      />

      <div className="width fd-home">
        {(breaking || demo) && (
          <div className="bulletin">
            {breaking && (
              <Breaking
                headline={breaking.headline}
                href={"/news/" + breaking.slug}
              />
            )}
            {demo && <DemoNotice />}
          </div>
        )}

        {data.state === "unavailable" && (
          <p className="notice" role="status">
            The data service is temporarily unavailable.
          </p>
        )}

        <div className="fd-terminal-grid">
          {/* LEFT COLUMN (5/12): Lead Story, Nifty Chart, Heatmap, Morning Desk, Since Last Visit */}
          <div className="fd-col-left">
            <div className="lead-feature">
              <Featured
                demo={demo}
                articles={featured.map(
                  ({
                    slug,
                    id,
                    headline,
                    summary,
                    category,
                    published_at,
                    is_sponsored,
                  }) => ({
                    slug,
                    id,
                    headline,
                    summary,
                    category,
                    published_at,
                    is_sponsored,
                  }),
                )}
              />
              <TradingPanel placement="compact" fallback={<MarketReferences />} />
            </div>

            <TradingPanel placement="home-chart" fallback={<BenchmarkChartWidget series={niftySeries} demo={demo} />} />

            <TradingPanel placement="home-heatmap" fallback={<MarketBreadthHeatmapWidget series={allSeries} demo={demo} />} />

            <TerminalPanel ariaLabel="Morning Desk briefing">
              <PanelHead
                title="Morning Desk"
                icon={<Sun size={15} aria-hidden="true" />}
                href="/morning-desk"
                linkLabel="Full briefing"
                badge={
                  <StatusBadge
                    tone={demo ? "demo" : "confirmed"}
                    label={`${today} IST`}
                  />
                }
              />
              <div className="fd-panel-body">
                <div className="fd-calc-grid">
                  <Link href="/morning-desk" className="fd-calc-tile">
                    <span>Top briefings</span>
                    <StatusBadge tone="neutral" label={String(data.news.length)} />
                  </Link>
                  <Link href="/calendar" className="fd-calc-tile">
                    <span>Today&apos;s events</span>
                    <StatusBadge
                      tone={todayEvents.length ? "live" : "neutral"}
                      label={String(todayEvents.length)}
                    />
                  </Link>
                  <Link href="/ipos" className="fd-calc-tile">
                    <span>Active IPOs</span>
                    <StatusBadge
                      tone={activeIpos.length ? "verified" : "neutral"}
                      label={String(activeIpos.length)}
                    />
                  </Link>
                  <Link href="/filings" className="fd-calc-tile">
                    <span>Disclosures</span>
                    <StatusBadge tone="neutral" label={String(data.filings.length)} />
                  </Link>
                </div>
              </div>
            </TerminalPanel>

            <SinceLastVisitWidget
              newsCount={data.news.length}
              filingsCount={data.filings.length}
              iposCount={data.ipos.length}
              eventsCount={data.events.length}
            />
          </div>

          {/* CENTER COLUMN (4/12): Top Stories, Corporate Filings & Radar, Calculators */}
          <div className="fd-col-center">
            <TerminalPanel className="live" ariaLabel="Top Stories and Live News">
              <PanelHead
                title="Top Stories"
                icon={<i className="live-dot" aria-hidden="true" />}
                href="/news"
                linkLabel="News Desk"
                badge={
                  <StatusBadge
                    tone={demo ? "demo" : data.news.length ? "verified" : "unavailable"}
                    label={demo ? "Demo" : data.news.length ? "Verified" : "Empty"}
                  />
                }
              />
              {topStories.length ? (
                <ol className="news-timeline">
                  {topStories.map((a) => (
                    <li key={a.id}>
                      <Link href={"/news/" + a.slug}>
                        <p>
                          <time dateTime={a.published_at}>
                            {!demo && istDate(a.published_at) !== today
                              ? shortDate(a.published_at) + " · "
                              : ""}
                            {istTime(a.published_at)} IST
                          </time>
                          <span>
                            {a.is_sponsored ? "Sponsored" : label(a.category)}
                          </span>
                        </p>
                        <strong>{a.headline}</strong>
                      </Link>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="empty compact">
                  <Activity size={20} />
                  <p>There are no published briefings yet.</p>
                </div>
              )}
            </TerminalPanel>

            <TerminalPanel ariaLabel="Corporate Filings and Filing Radar">
              <PanelHead
                title="Corporate Filings & Radar"
                icon={<Radar size={15} aria-hidden="true" />}
                href="/filings"
                linkLabel="Filing Radar"
                badge={
                  recentFilings.length ? (
                    <StatusBadge
                      tone={demo ? "demo" : "verified"}
                      label={`${recentFilings.length} recent`}
                    />
                  ) : undefined
                }
              />
              {recentFilings.length ? (
                <ul className="panel-rows">
                  {recentFilings.map((f) => (
                    <li key={f.id}>
                      <Link href={"/filings/" + f.id}>
                        <Issuer name={f.company_name} />
                        <span className="row-body">
                          <strong>{f.company_name}</strong>
                          <small>
                            {label(f.category)} · {f.title}
                          </small>
                        </span>
                        <time dateTime={f.announced_at}>
                          {demo || istDate(f.announced_at) === today
                            ? istTime(f.announced_at)
                            : shortDate(f.announced_at)}
                        </time>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty compact">
                  <FileText size={20} />
                  <p>No verified filings are available yet.</p>
                </div>
              )}
            </TerminalPanel>

            <PopularCalculatorsWidget />
          </div>

          {/* RIGHT COLUMN (3/12): IPO Tracker, Economic Calendar, Watchlist, Research & Most Active */}
          <div className="fd-col-right">
            <TerminalPanel ariaLabel="IPO Tracker">
              <PanelHead
                title="IPO Tracker"
                icon={<ChartNoAxesCombined size={15} aria-hidden="true" />}
                href="/ipos"
                linkLabel="IPO Centre"
              />
              {demo && !data.ipos.length && (
                <p className="notice" style={{ marginInline: 12 }}>
                  Editorial reference · 13 Dec 2026 IST.{" "}
                  <Link href="/ipos" className="link">
                    Full list →
                  </Link>
                </p>
              )}
              {ipoRows.length ? (
                <ul className="panel-rows">
                  {ipoRows.map((r) => (
                    <li key={r.key}>
                      <Link href={r.href}>
                        {r.left}
                        <span className="row-body">
                          <strong>{r.title}</strong>
                          <small>{r.sub}</small>
                        </span>
                        {r.right}
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty compact">
                  <ChartNoAxesCombined size={20} />
                  <p>No verified IPOs are available yet.</p>
                </div>
              )}
              {featuredIpos.some((i) => i.source?.name === "The IPO List (theipolist.in)") && (
                <p className="muted" style={{ margin: "0 14px 12px", fontSize: "0.8rem" }}>
                  Source ·{" "}
                  <a className="link" href="https://theipolist.in/ipo-data" target="_blank" rel="noopener noreferrer">
                    The IPO List (theipolist.in)
                  </a>
                </p>
              )}
            </TerminalPanel>
            <TerminalPanel ariaLabel="IPO subscription tracker">
              <PanelHead title="IPO subscription" href="/ipo-subscriptions" linkLabel="Open tracker" />
              {subscriptionLeaders.length ? (
                <ul className="panel-rows">
                  {subscriptionLeaders.map(row => (
                    <li key={row.id}>
                      <Link href={`/ipos/${row.ipo!.slug}#subscription`}>
                        <span className="row-body">
                          <strong>{row.ipo!.company_name}</strong>
                          <small>{istTime(row.observed_at)} IST · ipos.markets{row.is_delayed ? " · Delayed" : ""}</small>
                        </span>
                        <strong>{row.total_multiple}×</strong>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : <p className="note">Verified subscription snapshots are currently unavailable.</p>}
              <Link className="link" href="/ipo-subscriptions">View Mainboard and SME subscription status <ArrowUpRight size={13} /></Link>
            </TerminalPanel>

            <TerminalPanel ariaLabel="Economic Calendar">
              <PanelHead
                title="Economic Calendar"
                icon={<CalendarDays size={15} aria-hidden="true" />}
                href="/calendar"
                linkLabel="Calendar"
              />
              {events.length ? (
                <ul className="panel-rows">
                  {events.map((e) => (
                    <li key={e.id}>
                      <Link
                        href={`/calendar?date=${istDate(e.starts_at)}&event=${encodeURIComponent(e.id)}`}
                      >
                        <DateTile date={e.starts_at} />
                        <span className="row-body">
                          <strong>{e.title}</strong>
                          <small>
                            {(e.all_day ? "Date only" : istTime(e.starts_at) + " IST") +
                              " · " +
                              label(e.region)}
                          </small>
                        </span>
                        <span className="tag" data-kind={e.importance}>
                          {label(e.importance)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty compact">
                  <CalendarDays size={20} />
                  <p>No upcoming events are available yet.</p>
                </div>
              )}
            </TerminalPanel>

            <WatchlistSnapshotWidget demo={demo} />

            <TerminalPanel ariaLabel="Research documents and most active stocks">
              <PanelHead
                title="Research & Documents"
                icon={<BookOpenText size={15} aria-hidden="true" />}
                href="/research"
                linkLabel="Library"
              />
              {researchItems.length ? (
                <ul className="fd-feed-list">
                  {researchItems.map((item) => (
                    <li key={item.key}>
                      <Link href={item.href} className="fd-feed-item">
                        <div className="fd-feed-main">
                          <span className="fd-feed-title">{item.title}</span>
                          <span className="fd-feed-sub">{item.sub}</span>
                        </div>
                        <StatusBadge tone="neutral" label={item.kind} />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="fd-panel-body">
                  <UnavailableModule
                    title="Research index empty"
                    reason="Verified prospectuses, RBI/SEBI links, and filings appear here once published."
                    actionHref="/research"
                    actionLabel="Open Glossary"
                  />
                </div>
              )}
            </TerminalPanel>

            <TerminalPanel ariaLabel="Most active stocks">
              <PanelHead
                title="Most Active Stocks"
                icon={<BarChart3 size={15} aria-hidden="true" />}
                href="/markets"
                linkLabel="Markets"
                badge={<StatusBadge tone="unavailable" label="Unavailable" />}
              />
              <div className="fd-panel-body">
                <UnavailableModule
                  title="Intraday volume leaders unavailable"
                  reason="Awaiting licensed NSE/BSE turnover feed integration from backend."
                />
              </div>
            </TerminalPanel>
          </div>
        </div>

        <TradingPanel placement="global" />

        <div className="home-foot">
          <span>
            <Clock3 size={14} aria-hidden="true" />
            {now.toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "Asia/Kolkata",
            })}{" "}
            · All times in IST · Financial Markets. Simplified.
          </span>
          <Link href="/policies/disclaimer">
            Financial disclaimer <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </Shell>
  );
}
