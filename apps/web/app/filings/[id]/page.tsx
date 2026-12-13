import { companyPath } from "@/lib/companies";
import { References } from "@/components/references";
import { canIndex } from "@/lib/config";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";
import { Section, DemoNotice } from "@/components/shell";
import { Share } from "@/components/share";
import { Issuer } from "@/components/identity";
import { FollowCompany } from "@/components/personal";
import { SourceTrustBar } from "@/components/terminal/verification-drawer";
import { desk, filing } from "@/lib/data";
import { isDemo } from "@/lib/demo";
import { label, shortDate, istTime, safeUrl } from "@/lib/format";
type Props = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: Props) {
  const f = await filing((await params).id);
  return {
    title: f ? f.company_name + " · " + f.title : "Filing",
    description: f?.summary,
    alternates: { canonical: f ? "/filings/" + f.id : undefined },
    robots: { index: !!f && canIndex(), follow: canIndex() },
  };
}
export default async function Page({ params }: Props) {
  const f = await filing((await params).id);
  if (!f) notFound();
  const data = await desk(),
    demo = isDemo(),
    related = data.filings.filter(
      (r) => r.id !== f.id && r.company_name === f.company_name,
    );
  const issue = data.ipos.find((i) => i.company_name === f.company_name);
  return (
    <Section
      active="/filings"
      title={f.title}
      parent={{ href: "/filings", title: "Corporate Filings" }}
    >
      {demo && <DemoNotice />}
      <div className="reading-layout">
        <article className="panel pad detail">
          <div className="company-row">
            <Issuer name={f.company_name} />
            <div>
              <h2>{f.company_name}</h2>
              <p>{[f.symbol, f.sector].filter(Boolean).join(" · ")}</p>
            </div>
          </div>
          <div className="story-meta">
            <span className="tag">{label(f.category)}</span>
            <time dateTime={f.announced_at}>
              {shortDate(f.announced_at, true)} · {istTime(f.announced_at)} IST
            </time>
          </div>
          <SourceTrustBar
            meta={{
              sourceName: f.source?.name,
              sourceUrl: f.document_url,
              publishedAt: f.announced_at,
              verifiedAt: f.verified_at,
              demo,
              citationTitle: `${f.company_name} — ${f.title}`,
            }}
          />
          <h2>Disclosure summary</h2>
          <p className="prose">{f.summary}</p>
          <h2>Source document</h2>
          <p>
            {f.source?.name} ·{" "}
            {demo
              ? "Illustrative record"
              : "Verified " +
                shortDate(f.verified_at, true) +
                " · " +
                istTime(f.verified_at) +
                " IST"}
          </p>
          <div className="actions">
            {safeUrl(f.document_url) ? (
              <a
                href={safeUrl(f.document_url)!}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FileText size={16} /> Original filing{" "}
                <ArrowUpRight size={14} />
              </a>
            ) : (
              <p>This example has no exchange document.</p>
            )}
          </div>
          <References record={f} />
          <Share title={f.title} />
        </article>
        <aside className="stack">
          <section className="panel pad">
            <h2>Follow {f.company_name}</h2>
            {f.symbol && <FollowCompany symbol={f.symbol} demo={demo} />}
            <div className="actions">
              <Link href={companyPath(f.company_name)}>Company page</Link>
              <Link
                href={"/filings?company=" + encodeURIComponent(f.company_name)}
              >
                Company filings
              </Link>
              {issue && <Link href={"/ipos/" + issue.slug}>IPO profile</Link>}
            </div>
          </section>
          {!!related.length && (
            <section className="panel pad">
              <h2>More disclosures</h2>
              <div className="list">
                {related.map((r) => (
                  <article key={r.id}>
                    <h3>
                      <Link href={"/filings/" + r.id}>{r.title}</Link>
                    </h3>
                    <p>{shortDate(r.announced_at, true)}</p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </Section>
  );
}
