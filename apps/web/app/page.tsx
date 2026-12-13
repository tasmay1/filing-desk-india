import { snapshotEntries, snapshotHref } from "@/lib/ipo-snapshot";
import { TradingPanel } from "@/components/trading-panel";
import { Suspense } from "react";
import { Brand } from "@/components/header";
import { isBeta } from "@/lib/config";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChartNoAxesCombined,
  FileText,
  Calculator,
  Bookmark,
  Globe2,
  Clock3,
} from "lucide-react";
import { Shell, DemoNotice } from "@/components/shell";
import { Breaking } from "@/components/breaking";
import { Featured } from "@/components/featured";
import { Issuer, DateTile } from "@/components/identity";
import { Sparkline } from "@/components/sparkline";
import { desk } from "@/lib/data";
import { seriesFor, change, quoteNumber } from "@/lib/markets";
import {
  istTime,
  band,
  ipoStatus,
  label,
  istDate,
  shortDate,
} from "@/lib/format";
export const metadata = { alternates: { canonical: "/" } };
export const dynamic = "force-dynamic";
function More({ to, name }: { to: string; name: string }) {
  return (
    <Link href={to} aria-label={"View all " + name}>
      View all <ArrowRight size={14} />
    </Link>
  );
}
// Stream the navigation frame and stylesheet while public RLS queries run.
// Financial records are still checked on each request, including withdrawals.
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
            <div className="site-header">
              <div className="width header-inner">
                <Brand />
              </div>
            </div>
            <div className="ticker">
              <div className="width ticker-inner" role="status">
                Loading the desk…
              </div>
            </div>
            <div className="width home">
              <div className="lead">
                {isBeta() ? (
                  <Featured demo={false} articles={[]} />
                ) : (
                  <div className="hero" />
                )}
                <div className="panel" />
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
  const data = await desk(),
    demo = data.state === "demo",
    now = new Date(),
    today = istDate(now.toISOString());
  const breaking = data.news.find((a) => a.is_breaking && !a.is_sponsored);
  const featured = data.news
    .filter(
      (a) =>
        (data.news.length === 1 || a.id !== breaking?.id) && !a.is_sponsored,
    )
    .slice(0, 3);
  const quotes = seriesFor(data.quotes).slice(0, 5);
  const events = data.events
    .filter(
      (e) => demo || Date.parse(e.ends_at ?? e.starts_at) >= now.getTime(),
    )
    .slice(0, 3);
  const leadCalendar = !data.news.length && events.length > 0;
  // Dated editorial snapshot; not a live or licensed exchange feed.
  // Keep the fallback separate from public database records and detail routes.
  const ipoSnapshot = (demo ? snapshotEntries : []).filter((entry, index) => index < 5 || index === 5 || index === 8 || index === 9).map(entry => ({
    name: entry.company,
    detail: entry.details[0] + " · " + entry.details[1],
    state: entry.group.startsWith("Open") ? "Open" : entry.group.startsWith("Upcoming") ? "Upcoming" : entry.group.startsWith("Recently") ? "Closed" : "Listing",
  }));
  const panels = [
    {
      title: "IPO Tracker",
      href: "/ipos",
      Icon: ChartNoAxesCombined,
      rows: data.ipos.length ? data.ipos.slice(0, 3).map((i) => ({
        key: i.id,
        href: "/ipos/" + i.slug,
        left: <Issuer name={i.company_name} />,
        title: i.company_name,
        sub:
          (i.segment === "sme" ? "SME" : "Mainboard") +
          " · " +
          band(i.price_low, i.price_high),
        right: (
          <span className="tag" data-kind={i.status}>
            {i.status === "listed" ? "Listed" : ipoStatus(i.status)}
          </span>
        ),
      })) : ipoSnapshot.map((i) => ({
        key: i.name,
        href: snapshotHref(i.name),
        left: <Issuer name={i.name} />,
        title: i.name,
        sub: i.detail,
        right: <span className="tag">{i.state}</span>,
      })),
      empty: "No verified IPOs are available yet.",
    },
    {
      title: "Corporate Filings",
      href: "/filings",
      Icon: FileText,
      rows: data.filings.slice(0, 3).map((f) => ({
        key: f.id,
        href: "/filings/" + f.id,
        left: null,
        title: f.company_name,
        sub: f.title,
        right: (
          <time dateTime={f.announced_at}>
            {demo || istDate(f.announced_at) === today
              ? istTime(f.announced_at)
              : shortDate(f.announced_at)}
          </time>
        ),
      })),
      empty: "No verified filings are available yet.",
    },
    {
      title: "Economic Calendar",
      href: "/calendar",
      Icon: CalendarDays,
      rows: events.map((e) => ({
        key: e.id,
        href:
          "/calendar?date=" +
          istDate(e.starts_at) +
          "&event=" +
          encodeURIComponent(e.id),
        left: <DateTile date={e.starts_at} />,
        title: e.title,
        sub:
          (e.all_day ? "Date only" : istTime(e.starts_at) + " IST") +
          " · " +
          label(e.region),
        right: (
          <span className="tag" data-kind={e.importance}>
            {label(e.importance)}
          </span>
        ),
      })),
      empty: "No upcoming events are available yet.",
    },
  ];
  const calendarRows = panels[2].rows;
  if (leadCalendar)
    panels[2] = {
      title: "Live News",
      href: "/news",
      Icon: Activity,
      rows: [],
      empty: "There are no published briefings yet.",
    };
  return (
    <Shell>
      <h1 className="sr-only">Filing Desk India</h1>
      <TradingPanel
        placement="ticker"
        fallback={
          <section className="ticker" aria-label="Market snapshot">
            <div className="width ticker-inner">
              <Link href="/markets" className="ticker-title">
                <span>
                  <Activity size={16} /> Markets <ArrowUpRight size={13} />
                </span>
                <small>
                  {demo
                    ? "Demo data"
                    : quotes.length
                      ? "Source times in IST"
                      : "Data unavailable"}
                </small>
              </Link>
              <div className="ticker-quotes">
                {quotes.map((s) => {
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
                {!quotes.length && (
                  <Link className="ticker-empty" href="/markets">
                    Market data unavailable <ArrowUpRight size={16} />
                  </Link>
                )}
              </div>
            </div>
          </section>
        }
      />
      <div className="width home">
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
          <p className="notice">The data service is temporarily unavailable.</p>
        )}
        <div className="lead">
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
            <TradingPanel placement="compact" />
          </div>
          {leadCalendar ? (
            <section className="panel live" aria-label="Upcoming events">
              <div className="panel-head">
                <h2>
                  <CalendarDays size={20} /> Up next
                </h2>
                <More to="/calendar" name="calendar" />
              </div>
              <ol className="news-timeline">
                {calendarRows.map((row, i) => (
                  <li key={row.key}>
                    <Link href={row.href}>
                      <p>
                        <time dateTime={events[i].starts_at}>
                          {shortDate(events[i].starts_at)}
                        </time>
                        <span>
                          {events[i].all_day
                            ? "Date only"
                            : istTime(events[i].starts_at) + " IST"}
                        </span>
                      </p>
                      <strong>{row.title}</strong>
                    </Link>
                  </li>
                ))}
              </ol>
              <div className="research-link">
                <Link className="link" href="/research">
                  Explore the research library →
                </Link>
              </div>
            </section>
          ) : (
            <section className="panel live" aria-label="Live News">
              <div className="panel-head">
                <h2>
                  <i className="live-dot" /> Live News
                </h2>
                <More to="/news" name="news" />
              </div>
              {data.news.length ? (
                <ol className="news-timeline">
                  {data.news
                    .filter(
                      (a) => a.id !== featured[0]?.id || data.news.length === 1,
                    )
                    .slice(0, 4)
                    .map((a) => (
                      <li key={a.id}>
                        <Link href={"/news/" + a.slug}>
                          <p>
                            <time dateTime={a.published_at}>
                              {!demo && istDate(a.published_at) !== today
                                ? shortDate(a.published_at) + " · "
                                : ""}
                              {istTime(a.published_at)}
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
                <div className="empty">
                  <Activity size={24} />
                  <p>There are no published briefings yet.</p>
                </div>
              )}
            </section>
          )}
        </div>
        <TradingPanel placement="global" />
        <section className="intelligence" aria-label="Market intelligence">
          <div className="three-columns">
            {panels.map((p) => (
              <section className="panel" key={p.href}>
                <div className="panel-head">
                  <h2>
                    <p.Icon size={20} />
                    {p.title}
                  </h2>
                  <More to={p.href} name={p.title} />
                </div>
                {p.href === "/ipos" && data.ipos.slice(0, 3).some((i) => i.source?.name === "The IPO List (theipolist.in)") && (
                  <p className="muted">Source: <a href="https://theipolist.in/ipo-data" target="_blank" rel="noopener noreferrer">The IPO List (theipolist.in)</a></p>
                )}
                {demo && p.href === "/ipos" && !data.ipos.length && (
                  <p className="notice">
                    Editorial reference · 13 Dec 2026 IST. Reported, not officially verified or live.
                    {" "}<Link href="/ipos">Sources and full IPO list →</Link>
                  </p>
                )}
                {p.rows.length ? (
                  <ul className="panel-rows">
                    {p.rows.map((r) => (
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
                    <p.Icon size={20} />
                    <p>{p.empty}</p>
                  </div>
                )}
              </section>
            ))}
          </div>
        </section>
        <section className="explore" aria-label="More from Filing Desk India">
          {(
            [
              [
                Globe2,
                "Market Overview",
                "Compare indices, currencies and commodities",
                "/markets",
              ],
              [
                Bookmark,
                "Watchlist",
                "Your companies, stories and IPOs",
                "/watchlist",
              ],
              [
                Calculator,
                "Calculators",
                "Plan investments and estimate costs",
                "/calculators",
              ],
            ] as const
          ).map(([Icon, title, sub, href]) => (
            <Link key={href} href={href}>
              <Icon size={22} />
              <span>
                <strong>{title}</strong>
                <small>{sub}</small>
              </span>
              <ArrowUpRight size={17} />
            </Link>
          ))}
        </section>
        <div className="home-foot">
          <span>
            <Clock3 size={14} />
            {now.toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "Asia/Kolkata",
            })}{" "}
            · All times in IST
          </span>
          <Link href="/policies/disclaimer">
            Financial disclaimer <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </Shell>
  );
}
