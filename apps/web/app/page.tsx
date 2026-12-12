import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  FileText,
  TrendingUp,
  Globe2,
  Landmark,
} from "lucide-react";
import { Shell } from "@/components/shell";
import { Breaking } from "@/components/breaking";
import { desk } from "@/lib/data";
import { istTime, money, ipoStatus, label, istDate } from "@/lib/format";
export const dynamic = "force-dynamic";
const exampleQuotes = [
  ["NIFTY 50", "24,718.40", "+0.62%"],
  ["SENSEX", "81,486.21", "+0.48%"],
  ["BANK NIFTY", "53,264.75", "+0.31%"],
  ["INDIA VIX", "13.84", "−1.28%"],
  ["USD/INR", "84.62", "−0.12%"],
];
export default async function Home() {
  const data = await desk(),
    demo = data.state === "demo",
    first = data.news[0];
  const breaking = demo ? first : data.news.find((a) => a.is_breaking);
  const unique = [
    ...new Map(
      data.quotes.map((q) => [q.symbol, q] as const).reverse(),
    ).values(),
  ];
  const quotes = demo
    ? exampleQuotes
    : unique.length
      ? unique
          .slice(0, 5)
          .map((q) => [
            q.display_name,
            q.value,
            q.change_percent == null ? "—" : q.change_percent + "%",
          ])
      : exampleQuotes.map(([n]) => [n, "—", ""]);
  const date = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
  const panels = [
    {
      title: "IPO Tracker",
      href: "/ipos",
      Icon: TrendingUp,
      rows: data.ipos.slice(0, 3).map((i) => ({
        key: i.id,
        href: "/ipos/" + i.slug,
        title: i.company_name,
        sub:
          (i.segment === "sme" ? "SME" : "Mainboard") +
          " · " +
          money(i.price_low) +
          "–" +
          money(i.price_high),
        right: ipoStatus(i.status),
      })),
      empty: "No verified IPOs are available yet.",
    },
    {
      title: "Corporate Filings",
      href: "/filings",
      Icon: FileText,
      rows: data.filings.slice(0, 3).map((f) => ({
        key: f.id,
        href: "/filings?company=" + encodeURIComponent(f.company_name),
        title: f.company_name,
        sub: f.title,
        right: istTime(f.announced_at),
      })),
      empty: "No authorized corporate filings feed is configured.",
    },
    {
      title: "Economic Calendar",
      href: "/calendar",
      Icon: CalendarDays,
      rows: data.events.slice(0, 3).map((e) => ({
        key: e.id,
        href: "/calendar?date=" + istDate(e.starts_at),
        title: e.title,
        sub: label(e.region) + " · " + istDate(e.starts_at),
        right: label(e.importance),
      })),
      empty: "No verified economic events are available yet.",
    },
  ];
  return (
    <Shell>
      <section className="ticker" aria-label="Market snapshot">
        <div className="width ticker-inner">
          <div className="ticker-title">
            <span>
              <Activity size={16} /> Market snapshot
            </span>
            <small>
              {demo
                ? "Illustrative market data"
                : unique.length
                  ? "Source times in overview"
                  : "Data unavailable"}
            </small>
          </div>
          <div className="ticker-quotes">
            {quotes.map(([n, v, c], index) => (
              <div className="quote" key={n}>
                <div>
                  <small>{n}</small>
                  <p>
                    <strong>{v}</strong>
                    <span
                      className={
                        c.startsWith("−") || c.startsWith("-") ? "down" : "up"
                      }
                    >
                      {c}
                    </span>
                  </p>
                </div>
                {demo && (
                  <svg
                    width="50"
                    height="24"
                    viewBox="0 0 56 25"
                    className={index > 2 ? "down" : "up"}
                    aria-hidden="true"
                  >
                    <polyline
                      points={
                        index > 2
                          ? "0,4 8,7 14,5 22,12 29,9 37,16 44,14 55,20"
                          : "0,20 8,15 14,18 22,11 29,14 37,7 44,9 55,3"
                      }
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                  </svg>
                )}
              </div>
            ))}
          </div>
          <Link
            href="/markets"
            className="ticker-more"
            aria-label="Market overview"
          >
            <ArrowUpRight size={19} />
          </Link>
        </div>
      </section>
      <div className="width home">
        <Breaking
          demo={demo}
          headline={breaking?.headline}
          href={breaking ? "/news/" + breaking.slug : undefined}
        />
        <div className="home-title">
          <div>
            <h1>
              Market Desk<span>.</span>
            </h1>
            <p>Financial Markets. Simplified.</p>
          </div>
          <div className="date">
            <CalendarDays size={15} />
            {date}
            <span>IST</span>
          </div>
        </div>
        {demo && (
          <p className="demo-line">
            <b>DEMO</b> Illustrative headlines and figures. No live financial
            data.
          </p>
        )}
        {data.state === "unavailable" && (
          <p className="notice">The data service is temporarily unavailable.</p>
        )}
        <div className="lead">
          <article className="hero">
            <div>
              <span className="hero-tag">
                <i />
                {demo
                  ? "Demo · The Big Story"
                  : first
                    ? "From the desk"
                    : "Filing Desk India"}
              </span>
              <h2>
                {demo
                  ? "What the next RBI decision could mean for markets"
                  : (first?.headline ??
                    "A clearer view of India’s financial markets")}
              </h2>
              <p>
                {demo
                  ? "The signals to watch on inflation, liquidity and the path ahead for interest rates."
                  : (first?.summary ??
                    "Follow financial news, IPOs, corporate disclosures and the events that move markets.")}
              </p>
              <Link href={first ? "/news/" + first.slug : "/news"}>
                {first ? "Read the briefing" : "Explore live news"}{" "}
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </article>
          <section className="panel live" aria-label="Live News">
            <div className="panel-head">
              <h2>
                <i className="live-dot" />
                Live News
              </h2>
              <Link href="/news">
                View all <ArrowUpRight size={13} />
              </Link>
            </div>
            {data.news.length ? (
              <ol className="news-timeline">
                {data.news.slice(0, 4).map((a) => (
                  <li key={a.id}>
                    <Link href={"/news/" + a.slug}>
                      <p>
                        <time>{istTime(a.published_at)}</time> ·{" "}
                        {label(a.category)}
                      </p>
                      <strong>{a.headline}</strong>
                    </Link>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="empty">
                <Activity size={24} />
                <p>
                  Published stories will appear when an authorized source is
                  connected.
                </p>
              </div>
            )}
          </section>
        </div>
        <section className="intelligence">
          <div className="intelligence-head">
            <h2>Market Intelligence</h2>
            <span>
              <Clock3 size={13} /> All times in IST
            </span>
          </div>
          <div className="three-columns">
            {panels.map((p) => (
              <section className="panel" key={p.href}>
                <div className="panel-head">
                  <h2>
                    <span className="panel-icon">
                      <p.Icon size={17} />
                    </span>
                    {p.title}
                  </h2>
                  <Link href={p.href}>
                    View all <ArrowUpRight size={13} />
                  </Link>
                </div>
                {p.rows.length ? (
                  <ul className="panel-rows">
                    {p.rows.map((r) => (
                      <li key={r.key}>
                        <Link href={r.href}>
                          <span>
                            <strong>{r.title}</strong>
                            <small>{r.sub}</small>
                          </span>
                          <span className="tag">{r.right}</span>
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
          {[
            [
              Globe2,
              "Market Overview",
              "Indices, commodities and currencies",
              "/markets",
            ],
            [
              Landmark,
              "Watchlist",
              "Follow the companies you track",
              "/watchlist",
            ],
            [
              Activity,
              "Calculators",
              "Explore investment scenarios",
              "/calculators",
            ],
          ].map(([Icon, title, sub, href]) => {
            const Symbol = Icon as typeof Globe2;
            return (
              <Link key={String(href)} href={String(href)}>
                <Symbol size={21} />
                <span>
                  <strong>{String(title)}</strong>
                  <small>{String(sub)}</small>
                </span>
                <ArrowUpRight size={16} />
              </Link>
            );
          })}
        </section>
        <Link href="/policies/disclaimer" className="disclaimer-link">
          Financial disclaimer <ArrowUpRight size={12} />
        </Link>
      </div>
    </Shell>
  );
}
