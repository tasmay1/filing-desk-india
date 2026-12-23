import { Section, DataState } from "@/components/shell";
import { NewsDesk } from "@/components/desks";
import { account } from "@/lib/auth";
import { desk } from "@/lib/data";
export const dynamic = "force-dynamic";
export const metadata = {
  alternates: { canonical: "/news" },
  title: "Indian Financial News: Markets, RBI & IPOs",
  description:
    "Short, source-linked briefings on Indian markets, RBI policy, IPOs, the economy and company announcements, with times in IST.",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ feed?: string; company?: string }>;
}) {
  const [data, query] = await Promise.all([desk(), searchParams]);
  const a = data.state === "demo" ? null : await account();
  const prefs =
    a?.state === "authenticated"
      ? (
          await a.client
            .from("profiles")
            .select("preferences")
            .eq("id", a.user.id)
            .maybeSingle()
        ).data?.preferences
      : null;
  const topics: string[] = Array.isArray(prefs?.categories)
    ? prefs.categories.filter((v: unknown) => typeof v === "string")
    : [];
  return (
    <Section
      active="/news"
      title="Live News"
      description="Original briefings and verified announcements from Indian and global financial markets."
    >
      <DataState state={data.state} />
      <NewsDesk
        key={(query.feed ?? "") + (query.company ?? "")}
        initialCompany={
          typeof query.company === "string" ? query.company.slice(0, 180) : ""
        }
        interests={topics}
        initialPersonal={query.feed === "interests"}
        news={data.news}
        demo={data.state === "demo"}
      />
    </Section>
  );
}
