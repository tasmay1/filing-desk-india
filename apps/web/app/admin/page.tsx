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
  const day = new Date(new Date().getTime() + 19800000)
    .toISOString()
    .slice(0, 10);
  const month = day.slice(0, 7) + "-01";
  const [
    published,
    active,
    failed,
    today,
    monthly,
    storage,
    expenses,
    sources,
    controls,
  ] = await Promise.all([
    a.client
      .from("articles")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    a.client
      .from("sources")
      .select("id", { count: "exact", head: true })
      .eq("is_enabled", true)
      .eq("public_display_allowed", true)
      .or(
        "authorized_until.is.null,authorized_until.gt." +
          new Date().toISOString(),
      ),
    a.client
      .from("feed_jobs")
      .select("id", { count: "exact", head: true })
      .gt("failures", 0),
    a.client
      .from("ai_usage")
      .select("article_id", { count: "exact", head: true })
      .gte("created_at", day + "T00:00:00+05:30"),
    a.client
      .from("ai_usage")
      .select("article_id", { count: "exact", head: true })
      .gte("created_at", month + "T00:00:00+05:30"),
    a.client.rpc("storage_bytes"),
    a.client.from("cost_entries").select("amount").eq("month", month),
    a.client
      .from("sources")
      .select(
        "id,name,authorization_status,authorized_until,public_display_allowed,ai_allowed,last_success_at",
      )
      .order("authorized_until", { nullsFirst: false })
      .limit(20),
    a.client
      .from("site_settings")
      .select("value")
      .eq("key", "operations")
      .maybeSingle(),
  ]);
  const ops = controls.data?.value;
  const [users, news, ipos, filings, runs, flags, logs, queue, jobs, leads] =
    await Promise.all([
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
      a.client
        .from("articles")
        .select("id,headline,updated_at")
        .eq("status", "in_review")
        .order("updated_at", { ascending: true })
        .limit(8),
      a.client
        .from("feed_jobs")
        .select(
          "id,source_id,kind,enabled,failures,last_error,last_success_at,next_run_at,lease_until,interval_minutes",
        )
        .order("next_run_at")
        .limit(10),
      a.client
        .from("india_source_leads")
        .select("title,source_url,source_day")
        .order("source_day", { ascending: false })
        .limit(20),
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
        <Link href="/admin/imports">Import history and checks</Link>
        <Link href="/admin/assist">AI extraction assistant</Link>
        <Link href="/admin/billing">Test payments and refunds</Link>
        <Link href="/admin/settings">Plans and costs</Link>
      </div>
      <div className="metrics">
        {[
          ["Published articles", published],
          ["Active sources", active],
          ["Failed jobs", failed],
          ["AI requests today", today],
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
          <h2>Editorial review queue</h2>
          <div className="list">
            {queue.data?.map((item) => (
              <article key={item.id}>
                <h3>
                  <Link href={"/admin/content/news?id=" + item.id}>
                    {item.headline}
                  </Link>
                </h3>
                <p>
                  {istDate(item.updated_at)} · {istTime(item.updated_at)} IST
                </p>
              </article>
            ))}
            {!queue.data?.length && (
              <p>
                {queue.error
                  ? "Queue unavailable."
                  : "No articles are waiting for review."}
              </p>
            )}
          </div>
          <div className="actions">
            <Link href="/admin/content/news?status=in_review">
              All in review
            </Link>
            <Link href="/admin/content/news?id=new">New article</Link>
          </div>
        </section>
        <section className="panel pad">
          <h2>Indian research leads</h2>
          <p>
            Private links only. Dates refer to the original release or catalogue
            entry. Check the source and reuse rights before drafting.
          </p>
          <div className="list">
            {leads.data?.map((lead) => (
              <article key={lead.source_url}>
                <h3>
                  <a
                    href={lead.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {lead.title}
                  </a>
                </h3>
                <p>
                  {lead.source_url.startsWith("https://www.rbi.org.in/")
                    ? "RBI"
                    : "Data.gov.in catalogue"}{" "}
                  · {lead.source_day}
                </p>
              </article>
            ))}
            {!leads.data?.length && (
              <p>
                {leads.error
                  ? "Research queue unavailable."
                  : "No Indian research leads yet."}
              </p>
            )}
          </div>
        </section>
        <section className="panel pad">
          <h2>Scheduled feeds</h2>
          <div className="list">
            {jobs.data?.map((job) => (
              <article key={job.id}>
                <h3>
                  <Link href={"/admin/content/jobs?id=" + job.id}>
                    {sources.data?.find(s=>s.id===job.source_id)?.name ?? job.kind} · {job.kind} ·{" "}
                    {job.enabled
                      ? "Every " + job.interval_minutes + " min"
                      : "Disabled"}
                  </Link>
                </h3>
                <p>
                  {job.last_success_at
                    ? "Last success " + istDate(job.last_success_at) + " " + istTime(job.last_success_at) + " IST"
                    : "No successful run"}
                  {" · "}
                  {job.failures > 0
                    ? job.failures + " consecutive failure(s) · "
                    : job.enabled && Date.parse(job.next_run_at) < new Date().getTime() - 900000
                      ? "Overdue · "
                      : ""}
                  {job.enabled
                    ? "Next due " +
                      istDate(job.next_run_at) +
                      " · " +
                      istTime(job.next_run_at) +
                      " IST"
                    : "Collection paused"}
                  {job.last_error ? " · " + job.last_error : ""}
                </p>
              </article>
            ))}
            {!jobs.data?.length && (
              <p>
                {jobs.error
                  ? "Schedule unavailable."
                  : "No feeds are scheduled."}
              </p>
            )}
          </div>
          <div className="actions">
            <Link href="/admin/content/jobs">Manage schedule</Link>
            <Link href="/admin/content/sources">Review source permissions</Link>
          </div>
        </section>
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
          <h2>Operations · IST</h2>
          <p>
            Imports ·{" "}
            {process.env.COLLECTION_ENABLED === "true" && ops?.collect
              ? "Allowed"
              : "Paused"}
          </p>
          <p>
            AI this month · {monthly.count ?? "Unavailable"} /{" "}
            {ops?.monthly_calls ?? "—"} attempts
          </p>
          <p>
            Free AI drafts ·{" "}
            {ops?.ai &&
            process.env.AI_ENABLED === "true" &&
            process.env.GEMINI_FREE_PROJECT_CONFIRMED === "true" &&
            process.env.GEMINI_API_KEY
              ? "Subject to limits"
              : "Paused"}
          </p>
          <p>
            Database ·{" "}
            {storage.error || storage.data == null
              ? "Unavailable"
              : (Number(storage.data) / 1e6).toFixed(1) + " MB of 500 MB"}
          </p>
          <p>
            Monthly expenses entered manually ·{" "}
            {expenses.error
              ? "Unavailable"
              : "₹" +
                (expenses.data ?? [])
                  .reduce((n, e) => n + Number(e.amount), 0)
                  .toFixed(2)}
          </p>
          <p>Planning target ₹500. No provider billing connection.</p>
          <div className="actions">
        <Link href="/admin/imports">Import history and checks</Link>
            <Link href="/admin/billing">Test payments and refunds</Link>
        <Link href="/admin/settings">Pause collection or AI</Link>
          </div>
        </section>
        <section className="panel pad">
          <h2>Permissions and refreshes</h2>
          <div className="list">
            {sources.data?.map((s) => (
              <article key={s.id}>
                <Link href={"/admin/content/sources?id=" + s.id}>{s.name}</Link>
                <p>
                  {s.authorization_status} ·{" "}
                  {s.authorized_until
                    ? "Expires " + istDate(s.authorized_until)
                    : "No expiry supplied"}{" "}
                  · AI {s.ai_allowed ? "permitted" : "off"}
                </p>
                <p>
                  {s.last_success_at
                    ? "Last success " +
                      istDate(s.last_success_at) +
                      " " +
                      istTime(s.last_success_at) +
                      " IST"
                    : "No successful refresh"}
                </p>
              </article>
            ))}
            {!sources.data?.length && <p>No sources available.</p>}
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
        <Link href="/admin/imports">Import history and checks</Link>
            <Link href="/admin/billing">Test payments and refunds</Link>
        <Link href="/admin/settings">Manage recorded costs</Link>
          </div>
        </section>
      </div>
    </Section>
  );
}
