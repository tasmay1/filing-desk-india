import { Section, DataState } from "@/components/shell";
import { IpoDesk } from "@/components/issues";
import { desk } from "@/lib/data";
export const dynamic = "force-dynamic";
export const metadata = {
  alternates: { canonical: "/ipos" },
  title: "IPO Tracker",
  description:
    "Follow mainboard and SME offers from opening through allotment and listing.",
};
export default async function Page() {
  const data = await desk();
  return (
    <Section
      active="/ipos"
      title="IPO Tracker"
      description="Follow mainboard and SME offers from opening through allotment and listing."
    >
      <DataState state={data.state} />
      <IpoDesk ipos={data.ipos} />
    </Section>
  );
}
