import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { account } from "@/lib/auth";
import { Section } from "@/components/shell";
import { resources } from "@/lib/editor";
import { istDate, istTime } from "@/lib/format";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Admin workspace",
  robots: { index: false, follow: false },
};
export default async function Page() {
  const a = await account();
  if (a.state === "anonymous") redirect("/profile");
  if (a.state !== "authenticated")
    return (
      <Section
        active="/admin"
        title="Admin workspace unavailable"
        description="The account service must be configured and an administrator session verified before access is granted."
      >
        <div className="actions">
          <Link href="/profile">Account access</Link>
        </div>
      </Section>
    );
  if (!a.admin) notFound();
  const [users, news, ipos, filings, runs, flags, logs] = await Promise.all([
    a.client.from("profiles").select("id", { count: "exact", head: true }),
    a.client
      .from("articles")
      .select("id", { count: "exact", head: true })
      .eq("status", "in_review"),
    a.client.from("ipos").select("id", { count: "exact", head: true }),
    a.client.from("filings").select("id", { count: "exact", head: true }),
    a.client
      .from("ingestion_runs")
      .select("*")
      .order("started_at", { ascending: false })
      .limit(10),
    a.client.from("feature_flags").select("*"),
    a.client
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);
  return (
    <Section
      active="/admin"
      title="Admin workspace"
      description="Review the editorial queue, sources, scheduled jobs and platform status."
    >
      <div className="actions">
        {Object.entries(resources).map(([k, r]) => (
          <Link href={"/admin/content/" + k} key={k}>
            {r.name}
          </Link>
        ))}
        <Link href="/admin/settings">Plans and costs</Link>
      </div>
      <div className="metrics">
        {[
          ["Total users", users],
          ["News in review", news],
          ["IPO records", ipos],
          ["Corporate filings", filings],
        ].map(([title, result]) => (
          <article key={String(title)}>
            <small>{String(title)}</small>
            <strong>
              {(result as typeof users).error
                ? "Unavailable"
                : ((result as typeof users).count ?? "—")}
            </strong>
          </article>
        ))}
      </div>
      <div className="two-columns">
        <section className="panel pad">
          <h2>Recent ingestion runs</h2>
          <div className="list">
            {runs.data?.length ? (
              runs.data.map((r) => (
                <article key={r.id}>
                  <h3>
                    {r.status} {r.error_code ? "· " + r.error_code : ""}
                  </h3>
                  <p>
                    {istDate(r.started_at)} · {istTime(r.started_at)} IST ·
                    Attempt {r.attempt}
                  </p>
                </article>
              ))
            ) : (
              <p>
                {runs.error ? "Job history unavailable." : "No jobs have run."}
              </p>
            )}
          </div>
        </section>
        <section className="panel pad">
          <h2>Feature availability</h2>
          <div className="list">
            {flags.data?.map((f) => (
              <article key={f.key}>
                <h3>
                  {f.key.replaceAll("_", " ")} ·{" "}
                  {f.enabled ? "Enabled" : "Disabled"}
                </h3>
                <p>{f.description}</p>
              </article>
            ))}
          </div>
          <p className="note">
            Live advertising, payments and GMP remain disabled pending
            credentials and approvals.
          </p>
        </section>
        <section className="panel pad">
          <h2>Audit history</h2>
          <div className="list">
            {logs.data?.length ? (
              logs.data.map((l) => (
                <article key={l.id}>
                  <h3>{l.action}</h3>
                  <p>
                    {istDate(l.created_at)} · {istTime(l.created_at)} IST ·{" "}
                    {l.target}
                  </p>
                </article>
              ))
            ) : (
              <p>No audit events recorded.</p>
            )}
          </div>
        </section>
        <section className="panel pad">
          <h2>Analytics integrations</h2>
          <p>
            Traffic, app downloads, advertising revenue and subscription revenue
            require their respective analytics and provider integrations. No
            revenue figures are estimated.
          </p>
          <div className="actions">
            <Link href="/admin/settings">Manage recorded costs</Link>
          </div>
        </section>
      </div>
    </Section>
  );
}
