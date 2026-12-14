import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { account } from "@/lib/auth";
import { geminiConfig } from "@/lib/gemini";
import { resources } from "@/lib/editor";
import { Section } from "@/components/shell";
import { AiAssist } from "@/components/ai-assist";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "AI extraction assistant",
  robots: { index: false, follow: false },
};
export default async function Page() {
  const a = await account();
  if (a.state !== "authenticated") redirect("/profile");
  if (!a.admin) notFound();
  const [aiSources, allSources] = await Promise.all([
    a.client
      .from("sources")
      .select("id,name,authorization_status")
      .eq("ai_allowed", true)
      .eq("is_enabled", true)
      .order("name")
      .limit(100),
    a.client.from("sources").select("id,name,authorization_status").limit(100),
  ]);
  const config = geminiConfig();
  return (
    <Section
      active="/admin"
      title="AI extraction assistant"
      description="Paste text from a filing or offer document you are permitted to use. Gemini proposes editor fields; every value must match an excerpt of your text. Nothing is saved or published until you review and save it in the editor."
    >
      <div className="actions">
        <Link href="/admin">Overview</Link>
        <Link href="/admin/content/filings">{resources.filings.name}</Link>
        <Link href="/admin/content/ipos">{resources.ipos.name}</Link>
      </div>
      <p className="notice">
        {config
          ? "Gemini " + config.model + " is configured (free project). Google may use submitted text on the free tier: paste only public documents, never personal or paid-feed content."
          : "AI assistance is off on this server. The owner sets AI_ENABLED, GEMINI_FREE_PROJECT_CONFIRMED and GEMINI_API_KEY in the host's variables, and turns on AI under Plans and costs."}
      </p>
      {aiSources.error ? (
        <p>Sources could not be loaded. Check the database migration.</p>
      ) : !aiSources.data?.length ? (
        <p>
          No enabled source has AI use approved. Record ai_allowed and an
          ai_reference in Source permissions first.
        </p>
      ) : (
        <AiAssist
          aiSources={aiSources.data}
          sources={allSources.data ?? []}
          fields={{
            filing: resources.filings.fields,
            ipo: resources.ipos.fields,
          }}
          disabled={!config}
        />
      )}
    </Section>
  );
}
