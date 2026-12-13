import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { account } from "@/lib/auth";
import { resource, resources } from "@/lib/editor";
import { Section } from "@/components/shell";
import { Editor, SocialDraft } from "@/components/editor";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Editorial workspace",
  robots: { index: false, follow: false },
};
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ type: string }>;
  searchParams: Promise<{ id?: string; status?: string }>;
}) {
  const a = await account();
  if (a.state !== "authenticated") redirect("/profile");
  if (!a.admin) notFound();
  const type = (await params).type,
    spec = resource(type);
  if (!spec) notFound();
  const { id, status } = await searchParams;
  const modes = ["draft", "in_review", "published", "retracted"];
  const query = a.client.from(spec.table).select("*");
  if (type === "news" && status && modes.includes(status))
    query.eq("status", status);
  const [rows, current, sources] = await Promise.all([
    query
      .order(
        spec.table === "sources"
          ? "name"
          : spec.table === "feed_jobs"
            ? "next_run_at"
            : "created_at",
        { ascending: false },
      )
      .limit(100),
    id && id !== "new"
      ? a.client.from(spec.table).select("*").eq("id", id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    a.client.from("sources").select("id,name,authorization_status").limit(100),
  ]);
  return (
    <Section
      active="/admin"
      title={spec.name}
      description="Review original sources and permissions before publishing. All editor date-time inputs use UTC."
    >
      {type === "subscriptions" && <p className="notice">Manual snapshot workflow: enter figures only from an original source you are authorized to use, save a separate record for each observation, and include its source link and verification time. “Final” is for confirmed post-close figures. Public display and automatic collection remain disabled until separate redistribution and provider permissions are approved. Never enable a subscription feed job without that approval.</p>}
      <div className="actions">
        <Link href="/admin">Overview</Link>
        {Object.entries(resources).map(([k, r]) => (
          <Link key={k} href={"/admin/content/" + k}>
            {r.name}
          </Link>
        ))}
      </div>
      <div className="two-columns">
        <section className="panel pad">
          <h2>Records</h2>
          {type === "news" && (
            <div className="pills">
              {["", ...modes].map((mode) => (
                <Link
                  key={mode}
                  className="pill"
                  aria-current={mode === (status ?? "") ? "page" : undefined}
                  href={
                    mode
                      ? "/admin/content/news?status=" + mode
                      : "/admin/content/news"
                  }
                >
                  {mode.replaceAll("_", " ") || "All"}
                </Link>
              ))}
            </div>
          )}
          <div className="actions">
            <Link href={"/admin/content/" + type + "?id=new"}>
              Create record
            </Link>
          </div>
          {rows.error ? (
            <p>Records could not be loaded. Check the database migration.</p>
          ) : (
            <div className="list">
              {rows.data?.map((r) => (
                <article key={r.id}>
                  <h3>
                    <Link href={"/admin/content/" + type + "?id=" + r.id}>
                      {r.headline ||
                        r.display_name ||
                        r.company_name ||
                        r.title ||
                        r.name ||
                        r.endpoint ||
                        r.id}
                    </Link>
                  </h3>
                  <p>
                    {r.status ||
                      r.authorization_status ||
                      r.observed_at ||
                      (type === "jobs"
                        ? r.enabled
                          ? "Scheduled"
                          : "Disabled"
                        : r.verified_at
                          ? "Verified"
                          : "Pending review")}
                  </p>
                </article>
              ))}
              {!rows.data?.length && <p>No records yet.</p>}
            </div>
          )}
          <details style={{ marginTop: 24 }}>
            <summary>Source IDs</summary>
            {sources.data?.map((s) => (
              <p key={s.id} style={{ marginTop: 12, overflowWrap: "anywhere" }}>
                {s.name} · {s.authorization_status}
                <br />
                <code>{s.id}</code>
              </p>
            ))}
          </details>
        </section>
        <section className="panel pad">
          <h2>{id === "new" ? "Create record" : "Edit record"}</h2>
          {type === "news" && current.data?.collected_at && (
            <p className="notice">
              {current.data.ai_generated ? "AI draft · " : "Imported · "}Check
              every fact against the linked original. Collected{" "}
              {current.data.collected_at}.
            </p>
          )}
          {current.error ? (
            <p>Record unavailable.</p>
          ) : id === "new" || current.data ? (
            <Editor
              key={id}
              type={type}
              fields={spec.fields}
              sources={sources.data ?? []}
              record={current.data ?? {}}
            />
          ) : (
            <p>Select a record or create one.</p>
          )}
          {type === "news" && current.data?.status === "published" && (
            <SocialDraft
              headline={current.data.headline}
              summary={current.data.summary}
              source={current.data.source_url}
            />
          )}
        </section>
      </div>
    </Section>
  );
}
