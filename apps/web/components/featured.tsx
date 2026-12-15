"use client";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { storyBanner, storyPhoto, istTime, label } from "@/lib/format";
import type { Article } from "@filing-desk/shared";
import { Save } from "./personal";

type Lead = Pick<
  Article,
  | "id"
  | "slug"
  | "headline"
  | "summary"
  | "category"
  | "published_at"
  | "is_sponsored"
>;
export function Featured({
  articles,
  demo,
}: {
  articles: Lead[];
  demo: boolean;
}) {
  const [index, setIndex] = useState(0);
  const a = articles[index] ?? articles[0],
    n = articles.length;
  const move = (by: number) => setIndex((index + n + by) % n);
  const photo = a ? storyBanner(a.category, a.headline) : storyPhoto("corporate");
  return (
    <article
      className="hero"
      style={
        {
          "--wide-art": 'url("' + photo + '")',
          "--compact-art":
            'url("' + photo.replace(".webp", "-compact.avif") + '")',
        } as CSSProperties
      }
      aria-label="Featured briefings"
      aria-roledescription="carousel"
    >
      <div className="hero-copy" aria-live="polite">
        <div className="hero-byline">
          <span className="hero-tag">
            {a?.is_sponsored
              ? "Sponsored"
              : a
                ? "Top story"
                : "Filing Desk India"}
          </span>
          {a && (
            <>
              <span>{label(a.category)}</span>
              <i />
              <time dateTime={a.published_at}>
                {istTime(a.published_at)} IST
              </time>
            </>
          )}
        </div>
        <h2>
          <Link href={a ? "/news/" + a.slug : "/calculators"}>
            {a?.headline ?? "Financial Markets. Simplified."}
          </Link>
        </h2>
        <p>
          {a?.summary ??
            "Explore 12 free tools for investments, loans, retirement and IPO costs."}
        </p>
        <div className="hero-links">
          <Link
            className="hero-read"
            href={a ? "/news/" + a.slug : "/calculators"}
          >
            {a ? "Read full story" : "Explore calculators"}{" "}
            <ArrowRight size={17} />
          </Link>
          {a && (
            <Save
              key={a.id}
              compact
              demo={demo}
              entry={{
                id: a.id,
                kind: "article",
                title: a.headline,
                href: "/news/" + a.slug,
              }}
            />
          )}
        </div>
      </div>
      {n > 1 && (
        <div className="hero-controls">
          <div>
            {articles.map((s, i) => (
              <button
                key={s.slug}
                onClick={() => setIndex(i)}
                aria-label={"Show story " + (i + 1)}
                aria-pressed={index === i}
              >
                <span />
              </button>
            ))}
          </div>
          <button aria-label="Previous story" onClick={() => move(-1)}>
            <ChevronLeft size={18} />
          </button>
          <button aria-label="Next story" onClick={() => move(1)}>
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </article>
  );
}
