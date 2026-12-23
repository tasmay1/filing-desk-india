import { companyKey, companyPath, companyTags } from "@/lib/companies";
import { canIndex, siteOrigin } from "@/lib/config";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ipoName } from "@/lib/ipo-seo";
import { article, desk } from "@/lib/data";
import { isDemo } from "@/lib/demo";
import { istTime, shortDate, label, safeUrl, storyPhoto, storyBanner } from "@/lib/format";
import { Section, DemoNotice } from "@/components/shell";
import { Save } from "@/components/personal";
import { Share } from "@/components/share";
import { SourceTrustBar } from "@/components/terminal/verification-drawer";
import { ArticleReaderBar } from "@/components/terminal/article-reader-bar";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await article((await params).slug);
  return {
    // Long headlines drop the site name so search results show more of the story.
    title: a ? (a.headline.length > 45 ? { absolute: a.headline } : a.headline) : "News",
    description: a?.summary,
    alternates: { canonical: a ? "/news/" + a.slug : undefined },
    robots: { index: canIndex() && Boolean(a), follow: canIndex() },
    openGraph: {
      type: "article",
      publishedTime: a?.published_at,
      modifiedTime: a?.updated_at,
      url: a ? "/news/" + a.slug : undefined,
      images: a ? [storyPhoto(a.category)] : undefined,
      title: a?.headline,
      description: a?.summary,
    },
  };
}
export default async function Page({ params }: Props) {
  const a = await article((await params).slug);
  if (!a) notFound();
  const data = await desk(),
    tags = companyTags(a.companies),
    tagKeys = new Set(tags.map(companyKey)),
    offers = data.ipos.filter((i) => tagKeys.has(companyKey(i.company_name)));
  // Stories on the same company first, then the same category.
  const score = (s: (typeof data.news)[number]) =>
    2 * Number(companyTags(s.companies).some((c) => tagKeys.has(companyKey(c)))) +
    Number(s.category === a.category);
  const related = data.news
      .filter((s) => s.slug !== a.slug)
      .sort(
        (x, y) =>
          score(y) - score(x),
      )
      .slice(0, 3),
    demo = isDemo();
  const schema = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.headline,
    author: { "@type": "Organization", name: "Filing Desk India", url: siteOrigin() ?? undefined },
    image: siteOrigin() ? siteOrigin() + storyPhoto(a.category) : undefined,
    mainEntityOfPage: siteOrigin()
      ? siteOrigin() + "/news/" + a.slug
      : undefined,
    description: a.summary,
    datePublished: a.published_at,
    dateModified: a.updated_at,
    publisher: {
      "@type": "Organization",
      name: "Filing Desk India",
      logo: siteOrigin()
        ? { "@type": "ImageObject", url: siteOrigin() + "/desk-512.png" }
        : undefined,
    },
    articleSection: label(a.category),
    inLanguage: "en-IN",
  };
  return (
    <Section
      active="/news"
      title={a.headline}
      parent={{ href: "/news", title: "Live News" }}
    >
      {demo && <DemoNotice />}
      {!demo && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <div className="reading-layout">
        <article className="panel pad detail">
          <ArticleReaderBar
            wordCount={
              [a.headline, a.summary, a.what_happened, a.why_it_matters]
                .filter(Boolean)
                .join(" ")
                .split(/\s+/).length
            }
          />
          <figure
            className="story-cover"
            style={{ backgroundImage: 'url("' + storyBanner(a.category, a.headline) + '")' }}
          >
            <figcaption>Editorial illustration</figcaption>
          </figure>
          <span className="tag">{label(a.category)}</span>
          <SourceTrustBar
            meta={{
              sourceName: a.source?.name,
              sourceUrl: a.source_url,
              publishedAt: a.published_at,
              verifiedAt: a.verified_at,
              updatedAt: a.updated_at,
              correctionNote: a.correction_note,
              demo,
              citationTitle: a.headline,
            }}
          />
          {a.published_by_agent && (
            <p className="note" data-agent-label>
              AI-drafted summary of the linked official source, published
              automatically without editor review. Check the source before
              relying on it. Not investment advice.
            </p>
          )}
          <p className="note">
            {shortDate(a.published_at, true)} · {istTime(a.published_at)} IST ·{" "}
            {a.source?.name}
          </p>
          {a.is_sponsored && (
            <p className="notice">Sponsored · {a.sponsor_disclosure}</p>
          )}
          {a.correction_note && (
            <p className="notice">Correction · {a.correction_note}</p>
          )}
          {!!tags.length && (
            <div className="pills">
              {tags.map((c) => (
                <Link
                  key={c}
                  className="pill"
                  href={companyPath(c)}
                >
                  {c}
                </Link>
              ))}
            </div>
          )}
          {a.source_published_at && (
            <p className="note">
              Original release · {shortDate(a.source_published_at, true)} ·{" "}
              {istTime(a.source_published_at)} IST
            </p>
          )}
          <h2>In brief</h2>
          <p className="prose">{a.summary}</p>
          <h2>What happened</h2>
          <p className="prose">
            {a.what_happened ?? "Additional context has not been supplied."}
          </p>
          <h2>Why it matters</h2>
          <p className="prose">
            {a.why_it_matters ?? "Editorial context is not available."}
          </p>
          {a.important_numbers?.length > 0 && (
            <>
              <h2>Important numbers</h2>
              <dl className="facts">
                {a.important_numbers.map((n, index) => (
                  <div key={index}>
                    <dt>{n.label}</dt>
                    <dd>{n.value}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          <p className="note">
            Updated {shortDate(a.updated_at, true)} · {istTime(a.updated_at)}{" "}
            IST
          </p>
          {safeUrl(a.source_url) && (
            <div className="actions">
              <a
                href={safeUrl(a.source_url)!}
                target="_blank"
                rel="noopener noreferrer"
              >
                Original announcement ↗
              </a>
            </div>
          )}
        </article>
        <aside className="panel pad">
          <h2>Keep this briefing</h2>
          <Save
            demo={demo}
            entry={{
              id: a.id,
              kind: "article",
              title: a.headline,
              href: "/news/" + a.slug,
            }}
          />
          <Share
            title={a.headline}
            card={
              !demo && a.verified_at && !a.is_sponsored
                ? {
                    source: a.source?.name ?? "",
                    published: shortDate(a.published_at, true),
                  }
                : undefined
            }
          />
          <h2 style={{ marginTop: 24 }}>Companies and sectors</h2>
          <p>
            {[...tags, ...a.sectors].map(label).join(" · ") ||
              "No tags supplied."}
          </p>
          {!!offers.length && (
            <>
              <h2 style={{ marginTop: 28 }}>IPO details</h2>
              <div className="actions">
                {offers.map((i) => (
                  <Link key={i.id} href={"/ipos/" + i.slug}>
                    {ipoName(i)} dates and price
                  </Link>
                ))}
              </div>
            </>
          )}
          <h2 style={{ marginTop: 28 }}>More from the desk</h2>
          <div className="list">
            {related.map((s) => (
              <article key={s.slug}>
                <h3>
                  <Link href={"/news/" + s.slug}>{s.headline}</Link>
                </h3>
                <p>
                  {s.is_sponsored ? "Sponsored · " : ""}
                  {label(s.category)}
                </p>
              </article>
            ))}
          </div>
        </aside>
      </div>
    </Section>
  );
}
