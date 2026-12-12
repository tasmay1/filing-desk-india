import { Section, DataState } from "@/components/shell";
import { NewsDesk } from "@/components/desks";
import { desk } from "@/lib/data";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Live News",
  description:
    "Original briefings and verified announcements from Indian and global financial markets.",
};
export default async function Page() {
  const data = await desk();
  return (
    <Section
      active="/news"
      title="Live News"
      description="Original briefings and verified announcements from Indian and global financial markets."
    >
      <DataState state={data.state} />
      <NewsDesk news={data.news} />
    </Section>
  );
}
