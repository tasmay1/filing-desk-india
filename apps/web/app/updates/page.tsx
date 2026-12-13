import { Section, DataState } from "@/components/shell";
import { UpdatesCentre, type UpdateItem } from "@/components/terminal/updates-centre";
import { desk } from "@/lib/data";
import { isDemo } from "@/lib/demo";
import { istTime, shortDate, label } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Updates Centre",
  robots: { index: false, follow: false },
};

export default async function UpdatesPage() {
  const data = await desk();
  const demo = isDemo();

  const items: UpdateItem[] = [
    ...data.news
      .filter((n) => n.is_breaking)
      .map((n) => ({
        id: "news-" + n.id,
        kind: "Breaking News" as const,
        title: n.headline,
        subtitle: n.summary,
        href: "/news/" + n.slug,
        timestamp: n.published_at,
        timeDisplay: `${shortDate(n.published_at)} · ${istTime(n.published_at)} IST`,
      })),
    ...data.filings.map((f) => ({
      id: "filing-" + f.id,
      kind:
        f.category === "financial_results" || f.category === "quarterly_results"
          ? ("Corporate Results" as const)
          : ("Company Announcement" as const),
      title: `${f.company_name}: ${f.title}`,
      subtitle: `${label(f.category)} · ${f.summary}`,
      href: "/filings/" + f.id,
      timestamp: f.announced_at,
      timeDisplay: `${shortDate(f.announced_at)} · ${istTime(f.announced_at)} IST`,
    })),
    ...data.ipos.map((i) => ({
      id: "ipo-" + i.id,
      kind: "IPO Deadline" as const,
      title: `${i.company_name} IPO (${label(i.status)})`,
      subtitle: `${i.segment === "sme" ? "SME" : "Mainboard"} · Close: ${i.close_date ? shortDate(i.close_date, true) : "TBD"}`,
      href: "/ipos/" + i.slug,
      timestamp: i.verified_at,
      timeDisplay: i.close_date ? `Closes ${shortDate(i.close_date, true)}` : "Schedule pending",
    })),
    ...data.events.slice(0, 12).map((e) => ({
      id: "event-" + e.id,
      kind: "Economic Event" as const,
      title: e.title,
      subtitle: `${label(e.region)} · ${label(e.importance)} importance`,
      href: `/calendar?event=${encodeURIComponent(e.id)}`,
      timestamp: e.starts_at,
      timeDisplay: `${shortDate(e.starts_at, true)} · ${e.all_day ? "Date only" : istTime(e.starts_at) + " IST"}`,
    })),
  ].sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));

  return (
    <Section
      active="/updates"
      title="Updates Centre"
      description="Unified terminal notifications across breaking news, corporate results, announcements, IPO deadlines, and economic events."
    >
      <DataState state={data.state} />
      <UpdatesCentre items={items} demo={demo} />
    </Section>
  );
}
