import { Section, DataState } from "@/components/shell";
import { Calendar } from "@/components/calendar";
import { desk } from "@/lib/data";
import { istDate, validDate } from "@/lib/format";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Economic Calendar",
  description: "Policy meetings, economic releases and IPO milestones in IST.",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const data = await desk(),
    initialDate = validDate((await searchParams).date);
  return (
    <Section
      active="/calendar"
      title="Economic Calendar"
      description="Follow policy meetings, economic releases, IPO milestones and corporate actions in IST."
    >
      <DataState state={data.state} />
      <Calendar
        key={initialDate ?? "month"}
        events={data.events}
        today={istDate(new Date().toISOString())}
        initialDate={initialDate}
      />
    </Section>
  );
}
