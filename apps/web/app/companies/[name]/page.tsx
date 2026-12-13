import Link from "next/link";
import { notFound } from "next/navigation";
import { Section, DemoNotice } from "@/components/shell";
import { References } from "@/components/references";
import { TradingPanel } from "@/components/trading-panel";
import { desk } from "@/lib/data";
import { companies, companyKey, companyPath } from "@/lib/companies";
import { shortDate, ipoStatus } from "@/lib/format";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ name: string }> };

async function resolveCompany({ params }: Props) {
  const [data, route] = await Promise.all([desk(), params]);
  // The App Router can preserve URL escapes in a dynamic segment.
  let key: string;
  try {
    key = companyKey(decodeURIComponent(route.name));
  } catch {
    notFound();
  }
  const name = companies(data).get(key);
  if (!name) notFound();
  return { data, name };
}

export async function generateMetadata(props: Props) {
  const { name } = await resolveCompany(props);
  return {
    title: name + " · Company coverage",
    alternates: { canonical: companyPath(name) },
    description: "Published news, filings and IPO documents for " + name + ".",
  };
}

export default async function Company(props: Props) {
  const { data, name } = await resolveCompany(props);
  const matches = (value: string) => companyKey(value) === companyKey(name);
  const articles = data.news.filter((a) => a.companies.some(matches));
  const filings = data.filings.filter((f) => matches(f.company_name));
  const issues = data.ipos.filter((i) => matches(i.company_name));
  return (
    <Section
      active="/news"
      title={name}
      description="Company coverage and original sources"
    >
      {data.state === "demo" && <DemoNotice />}
      <div className="two-columns">
        <div className="stack">
          {articles.length > 0 && (
            <section className="panel pad">
              <h2>Company news</h2>
              <div className="list">
                {articles.map((a) => (
                  <article key={a.id}>
                    <p>
                      {shortDate(a.published_at, true)} · {a.source?.name}
                    </p>
                    <h3>
                      <Link href={"/news/" + a.slug}>{a.headline}</Link>
                    </h3>
                    <p>{a.summary}</p>
                  </article>
                ))}
              </div>
            </section>
          )}
          {filings.length > 0 && (
            <section className="panel pad">
              <h2>Corporate filings</h2>
              <div className="list">
                {filings.map((f) => (
                  <article key={f.id}>
                    <p>
                      {shortDate(f.announced_at, true)} · {f.source?.name}
                    </p>
                    <h3>
                      <Link href={"/filings/" + f.id}>{f.title}</Link>
                    </h3>
                  </article>
                ))}
              </div>
            </section>
          )}
          {issues.length > 0 && (
            <section className="panel pad">
              <h2>Public offers</h2>
              <div className="list">
                {issues.map((i) => (
                  <article key={i.id}>
                    <h3>
                      <Link href={"/ipos/" + i.slug}>{i.company_name} IPO</Link>
                    </h3>
                    <p>
                      {ipoStatus(i.status)} · {i.source?.name}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
        <aside className="stack">
          <TradingPanel placement="company" company={name} />
          <section className="panel pad">
            <h2>Research {name}</h2>
            <div className="actions">
              <Link href={"/news?company=" + encodeURIComponent(name)}>
                Filter news
              </Link>
              <Link href={"/filings?company=" + encodeURIComponent(name)}>
                Search filings
              </Link>
            </div>
            <p className="note">
              Market prices and technical signals are unavailable.
            </p>
          </section>
          {[...filings, ...issues]
            .filter((r) => r.document_references?.length)
            .slice(0, 3)
            .map((r) => (
              <References key={r.id} record={r} />
            ))}
        </aside>
      </div>
    </Section>
  );
}
