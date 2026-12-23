import { Section, DataState } from "@/components/shell";
import { Calendar } from "@/components/calendar";
import { desk } from "@/lib/data";
import { istDate, validDate } from "@/lib/format";
export const dynamic = "force-dynamic";
export const metadata = {
  alternates: { canonical: "/calendar" },
  title: "Economic Calendar India: RBI, Data & IPO Dates",
  description:
    "Economic calendar for India in IST: RBI policy meetings, inflation and GDP releases, US data and IPO opening, allotment and listing dates.",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; event?: string }>;
}) {
  const data = await desk(),
    query = await searchParams,
    initialDate = validDate(query.date);
  return (
    <Section
      active="/calendar"
      title="Economic Calendar"
      description="Follow policy meetings, economic releases, IPO milestones and corporate actions in IST."
    >
      <DataState state={data.state} />
      <Calendar
        key={(initialDate ?? "month") + (query.event ?? "")}
        initialEvent={query.event}
        demo={data.state === "demo"}
        events={data.events}
        today={istDate(new Date().toISOString())}
        initialDate={initialDate}
      />
    </Section>
  );
}
