import Link from "next/link";
import {
  Building2,
  CalendarDays,
  ChartNoAxesCombined,
  Globe2,
  Landmark,
  Newspaper,
  Sun,
} from "lucide-react";
import { Section, DataState } from "@/components/shell";
import { TerminalPanel, PanelHead, UnavailableModule } from "@/components/terminal/panel";
import { StatusBadge } from "@/components/terminal/status-badge";
import { desk } from "@/lib/data";
import { istDate, istTime, label, shortDate, band, ipoStatus } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Morning Desk: Daily Market Briefing for India",
  alternates: { canonical: "/morning-desk" },
  description:
    "Today's Indian market briefing: overnight developments, economic events, IPOs opening and closing, central bank updates and company filings.",
};

export default async function MorningDeskPage() {
  const data = await desk();
  const demo = data.state === "demo";
  const today = istDate(new Date().toISOString());

  const majorNews = data.news.filter((a) => !a.is_sponsored).slice(0, 6);
  const centralBankNews = data.news.filter(
    (a) =>
      !a.is_sponsored &&
      (a.category === "rbi" ||
        /rbi|mpc|fed|central bank|repo/i.test(a.headline + " " + a.summary)),
  );
  const globalNews = data.news.filter(
    (a) => !a.is_sponsored && a.category === "global_markets",
  );
  const todayEvents = data.events.filter((e) => istDate(e.starts_at) === today);
  const upcomingEvents = (todayEvents.length ? todayEvents : data.events).slice(0, 6);
  const activeIpos = data.ipos.filter(
    (i) =>
      i.open_date === today ||
      i.close_date === today ||
      ["open", "upcoming"].includes(i.status),
  );
  const announcements = data.filings.slice(0, 6);

  return (
    <Section
      active="/morning-desk"
      title="Morning Desk"
      description={`Compact daily financial briefing for ${today} IST. Compiled exclusively from verified published records and official schedules.`}
    >
      <DataState state={data.state} />

      <div className="two-columns" style={{ marginTop: 0 }}>
        <TerminalPanel ariaLabel="Major financial news">
          <PanelHead
            title="Key Market & Overnight Developments"
            icon={<Newspaper size={15} />}
            href="/news"
            linkLabel="News Desk"
            badge={<StatusBadge tone={demo ? "demo" : "verified"} label={demo ? "Demo" : "Verified"} />}
          />
          {majorNews.length ? (
            <ul className="fd-feed-list">
              {majorNews.map((a) => (
                <li key={a.id}>
                  <Link href={`/news/${a.slug}`} className="fd-feed-item">
                    <div className="fd-feed-main">
                      <div className="fd-feed-meta">
                        <span>{label(a.category)}</span>
                        <span>{shortDate(a.published_at)} · {istTime(a.published_at)} IST</span>
                      </div>
                      <span className="fd-feed-title">{a.headline}</span>
                      <span className="fd-feed-sub">{a.summary}</span>
                    </div>
                    {a.is_breaking && <StatusBadge tone="breaking" label="Breaking" />}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="fd-panel-body">
              <UnavailableModule title="No stories published yet" reason="Verified articles will appear here once published." />
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel ariaLabel="Today's economic events and central bank schedule">
          <PanelHead
            title={todayEvents.length ? "Today's Economic Events" : "Upcoming Economic Events"}
            icon={<CalendarDays size={15} />}
            href="/calendar"
            linkLabel="Full calendar"
            badge={<StatusBadge tone={todayEvents.length ? "live" : "neutral"} label={`${today} IST`} />}
          />
          {upcomingEvents.length ? (
            <ul className="fd-feed-list">
              {upcomingEvents.map((e) => (
                <li key={e.id}>
                  <Link
                    href={`/calendar?date=${istDate(e.starts_at)}&event=${encodeURIComponent(e.id)}`}
                    className="fd-feed-item"
                  >
                    <div className="fd-feed-main">
                      <div className="fd-feed-meta">
                        <span>{label(e.region)}</span>
                        <span>{shortDate(e.starts_at, true)} · {e.all_day ? "Date only" : `${istTime(e.starts_at)} IST`}</span>
                      </div>
                      <span className="fd-feed-title">{e.title}</span>
                    </div>
                    <StatusBadge
                      tone={e.importance === "high" ? "breaking" : e.importance === "medium" ? "warning" : "neutral"}
                      label={label(e.importance)}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="fd-panel-body">
              <UnavailableModule title="No scheduled events" reason="Economic and policy events will appear here when scheduled." />
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel ariaLabel="IPOs opening or closing">
          <PanelHead
            title="IPO Watch & Deadlines"
            icon={<ChartNoAxesCombined size={15} />}
            href="/ipos"
            linkLabel="IPO Centre"
          />
          {activeIpos.length ? (
            <ul className="fd-feed-list">
              {activeIpos.map((i) => (
                <li key={i.id}>
                  <Link href={`/ipos/${i.slug}`} className="fd-feed-item">
                    <div className="fd-feed-main">
                      <span className="fd-feed-title">{i.company_name}</span>
                      <span className="fd-feed-sub">
                        {i.segment === "sme" ? "SME" : "Mainboard"} · {band(i.price_low, i.price_high)} · Opens {i.open_date ? shortDate(i.open_date) : "TBD"} · Closes {i.close_date ? shortDate(i.close_date) : "TBD"}
                      </span>
                    </div>
                    <StatusBadge tone={i.status === "open" ? "live" : "neutral"} label={ipoStatus(i.status)} />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="fd-panel-body">
              <UnavailableModule title="No active IPO windows" reason="Open and upcoming IPOs will appear here." />
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel ariaLabel="Relevant company announcements">
          <PanelHead
            title="Corporate Announcements & Results"
            icon={<Building2 size={15} />}
            href="/filings"
            linkLabel="Filing Radar"
          />
          {announcements.length ? (
            <ul className="fd-feed-list">
              {announcements.map((f) => (
                <li key={f.id}>
                  <Link href={`/filings/${f.id}`} className="fd-feed-item">
                    <div className="fd-feed-main">
                      <div className="fd-feed-meta">
                        <span>{f.company_name}</span>
                        <span>{label(f.category)}</span>
                      </div>
                      <span className="fd-feed-title">{f.title}</span>
                    </div>
                    <span className="muted" style={{ fontSize: 11 }}>{shortDate(f.announced_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="fd-panel-body">
              <UnavailableModule title="No disclosures yet" reason="Corporate announcements appear once verified." />
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel ariaLabel="Central bank watch">
          <PanelHead
            title="Central Bank Decisions & Policy"
            icon={<Landmark size={15} />}
            href="/news"
            linkLabel="Policy coverage"
          />
          {centralBankNews.length ? (
            <ul className="fd-feed-list">
              {centralBankNews.map((a) => (
                <li key={a.id}>
                  <Link href={`/news/${a.slug}`} className="fd-feed-item">
                    <div className="fd-feed-main">
                      <span className="fd-feed-title">{a.headline}</span>
                      <span className="fd-feed-sub">{a.summary}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="fd-panel-body">
              <UnavailableModule title="No central bank items" reason="RBI MPC and Federal Reserve policy updates appear here." />
            </div>
          )}
        </TerminalPanel>

        <TerminalPanel ariaLabel="International developments">
          <PanelHead
            title="International Developments"
            icon={<Globe2 size={15} />}
            href="/news"
            linkLabel="Global markets"
          />
          {globalNews.length ? (
            <ul className="fd-feed-list">
              {globalNews.map((a) => (
                <li key={a.id}>
                  <Link href={`/news/${a.slug}`} className="fd-feed-item">
                    <div className="fd-feed-main">
                      <span className="fd-feed-title">{a.headline}</span>
                      <span className="fd-feed-sub">{a.summary}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="fd-panel-body">
              <UnavailableModule title="No global updates" reason="Global market briefings appear here once published." />
            </div>
          )}
        </TerminalPanel>
      </div>

      <p className="note" style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <Sun size={14} aria-hidden="true" />
        Morning Desk compiles verified articles, filings, IPO schedules, and calendar entries with zero automated AI summarisation cost.
      </p>
    </Section>
  );
}
