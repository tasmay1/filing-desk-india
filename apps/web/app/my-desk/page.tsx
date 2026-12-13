import { Section, DataState } from "@/components/shell";
import { MyDeskClient } from "@/components/terminal/my-desk-client";
import { account } from "@/lib/auth";
import { desk } from "@/lib/data";
import { isDemo } from "@/lib/demo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Desk",
  description:
    "Your personalised financial workspace: followed companies, tracked IPOs, filings, news, reminders and saved briefings.",
  robots: { index: false, follow: false },
};

export default async function MyDeskPage() {
  const [a, data] = await Promise.all([account(), desk()]);
  const demo = isDemo();

  let serverCompanies: string[] = [];
  let serverSavedArticles: { id: string; slug: string; headline: string }[] = [];
  let serverTrackedIpos: { id: string; slug: string; company_name: string }[] = [];

  if (!demo && a.state === "authenticated") {
    const [companies, articles, ipos] = await Promise.all([
      a.client.from("watchlist_items").select("symbol").eq("user_id", a.user.id),
      a.client
        .from("saved_articles")
        .select("articles!inner(id,slug,headline)")
        .eq("user_id", a.user.id),
      a.client
        .from("tracked_ipos")
        .select("ipos!inner(id,slug,company_name)")
        .eq("user_id", a.user.id),
    ]);
    serverCompanies = (companies.data ?? []).map((c) => c.symbol);
    serverSavedArticles = (
      (articles.data as unknown as {
        articles: { id: string; slug: string; headline: string };
      }[]) ?? []
    ).map((r) => r.articles);
    serverTrackedIpos = (
      (ipos.data as unknown as {
        ipos: { id: string; slug: string; company_name: string };
      }[]) ?? []
    ).map((r) => r.ipos);
  }

  return (
    <Section
      active="/my-desk"
      title="My Desk"
      description="Personalised terminal workspace for followed companies, tracked IPOs, corporate disclosures, reminders and saved stories."
    >
      <DataState state={data.state} />
      <MyDeskClient
        news={data.news}
        filings={data.filings}
        ipos={data.ipos}
        events={data.events}
        demo={demo}
        serverCompanies={serverCompanies}
        serverSavedArticles={serverSavedArticles}
        serverTrackedIpos={serverTrackedIpos}
      />
    </Section>
  );
}
