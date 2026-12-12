import { buildBriefing } from "@/lib/digest";
import { istDate } from "@/lib/format";
import Link from "next/link";
import { account } from "@/lib/auth";
import { isDemo } from "@/lib/demo";
import { Section, DemoNotice } from "@/components/shell";
import { desk } from "@/lib/data";
import {
  CompanyUpdates,
  CompanyForm,
  DemoSaved,
  Save,
} from "@/components/personal";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Watchlist",
  robots: { index: false, follow: false },
};
export default async function Page() {
  const [a, data] = await Promise.all([account(), desk()]);
  const filings = data.filings.map(
    ({ id, title, company_name, symbol, announced_at }) => ({
      id,
      title,
      company_name,
      symbol,
      announced_at,
    }),
  );
  if (isDemo() || a.state !== "authenticated")
    return (
      <Section
        active="/watchlist"
        title="Your watchlist"
        description="Keep companies, saved stories and IPOs together."
      >
        {isDemo() ? (
          <>
            <DemoNotice />
            <div className="two-columns">
              <section className="panel pad">
                <h2>Add a company</h2>
                <CompanyForm demo />
              </section>
              <section className="panel pad">
                <h2>Saved in this browser</h2>
                <DemoSaved />
              </section>
            </div>
            <CompanyUpdates filings={filings} />
          </>
        ) : (
          <section className="panel pad">
            <h2>Sign in to sync your watchlist</h2>
            <div className="actions">
              <Link href="/profile">Sign in</Link>
            </div>
          </section>
        )}
      </Section>
    );
  const [profile, companies, articles, ipos] = await Promise.all([
    a.client
      .from("profiles")
      .select("preferences")
      .eq("id", a.user.id)
      .maybeSingle(),
    a.client
      .from("watchlist_items")
      .select("symbol,exchange")
      .eq("user_id", a.user.id),
    a.client
      .from("saved_articles")
      .select("articles!inner(id,slug,headline)")
      .eq("user_id", a.user.id),
    a.client
      .from("tracked_ipos")
      .select("ipos!inner(id,slug,company_name)")
      .eq("user_id", a.user.id),
  ]);
  const stories = articles.data as unknown as
      { articles: { id: string; slug: string; headline: string } }[] | null,
    issues = ipos.data as unknown as
      { ipos: { id: string; slug: string; company_name: string } }[] | null;
  const today = istDate(new Date().toISOString());
  const alerts = buildBriefing(
    data,
    profile.data?.preferences ?? {},
    (companies.data ?? []).map((c) => c.symbol),
    (issues ?? []).map((i) => i.ipos.id),
    today,
  );
  return (
    <Section
      active="/watchlist"
      title="Your watchlist"
      description="Your saved companies, stories and IPOs."
    >
      {[profile, companies, articles, ipos].some((r) => r.error) && (
        <p className="notice">Some saved items could not be loaded.</p>
      )}
      <div className="two-columns">
        <section className="panel pad">
          <h2>Add a company</h2>
          <CompanyForm />
        </section>
        <section className="panel pad">
          <h2>Companies</h2>
          <div className="list">
            {companies.data?.map((c) => (
              <article key={c.symbol + c.exchange}>
                <h3>
                  <Link
                    href={"/filings?company=" + encodeURIComponent(c.symbol)}
                  >
                    {c.symbol} · {c.exchange}
                  </Link>
                </h3>
                <CompanyForm symbol={c.symbol} exchange={c.exchange} />
              </article>
            ))}
            {!companies.data?.length && <p>No companies added.</p>}
          </div>
        </section>
      </div>
      <section className="panel pad evidence" style={{ marginTop: 24 }}>
        <h2>Daily briefing · {today} IST</h2>
        {alerts.length ? (
          alerts.map((a) => (
            <article key={a.href}>
              <span className="tag">{a.kind}</span>
              <h3>
                <Link href={a.href}>{a.title}</Link>
              </h3>
            </article>
          ))
        ) : (
          <p>
            {data.state === "available"
              ? "No updates match your alerts today."
              : "Updates are temporarily unavailable."}
          </p>
        )}
        <Link href="/account" className="link">
          Manage briefing and alerts
        </Link>
      </section>
      <CompanyUpdates
        filings={filings}
        symbols={(companies.data ?? []).map((c) => c.symbol)}
      />
      <section className="panel pad" style={{ marginTop: 24 }}>
        <h2>Saved stories and tracked IPOs</h2>
        <div className="list">
          {stories?.map(({ articles: s }) => (
            <article key={s.id}>
              <h3>
                <Link href={"/news/" + s.slug}>{s.headline}</Link>
              </h3>
              <Save
                remove
                entry={{
                  id: s.id,
                  title: s.headline,
                  href: "/news/" + s.slug,
                  kind: "article",
                }}
              />
            </article>
          ))}
          {issues?.map(({ ipos: i }) => (
            <article key={i.id}>
              <h3>
                <Link href={"/ipos/" + i.slug}>{i.company_name}</Link>
              </h3>
              <Save
                remove
                entry={{
                  id: i.id,
                  title: i.company_name,
                  href: "/ipos/" + i.slug,
                  kind: "ipo",
                }}
              />
            </article>
          ))}
          {!stories?.length && !issues?.length && (
            <p>No readable saved stories or IPOs.</p>
          )}
        </div>
      </section>
    </Section>
  );
}
