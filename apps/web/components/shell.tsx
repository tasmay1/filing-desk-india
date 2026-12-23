import { companies, companyPath } from "@/lib/companies";
import { Install } from "./install";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Info } from "lucide-react";
import { istDate } from "@/lib/format";
import { seriesFor } from "@/lib/markets";
import { calculatorNames } from "@filing-desk/shared";
import { isBeta, siteOrigin, canIndex } from "@/lib/config";
import { isDemo } from "@/lib/demo";
import { desk } from "@/lib/data";
import { socialLinks } from "@/lib/social";
import { Header, Brand } from "./header";
import { BackToTop } from "./terminal/back-to-top";
export async function Shell({
  active = "/",
  children,
}: {
  active?: string;
  children: ReactNode;
}) {
  const data = await desk();
  const entries = [
    ...Object.entries(calculatorNames).map(([key, title]) => ({
      title,
      href: "/calculators?tool=" + key,
      type: "Calculator",
    })),
    ...Array.from(companies(data).values(), (title) => ({
      title,
      href: companyPath(title),
      type: "Company",
    })),
    ...data.news.map((a) => ({
      title: a.headline,
      href: "/news/" + a.slug,
      type: data.state === "demo" ? "Demo story" : "News",
    })),
    ...data.ipos.map((i) => ({
      title: i.company_name,
      href: "/ipos/" + i.slug,
      type: data.state === "demo" ? "Demo IPO" : "IPO",
    })),
    ...data.filings.map((f) => ({
      title: f.title,
      href: "/filings/" + f.id,
      type:
        (data.state === "demo" ? "Demo filing" : "Filing") +
        " · " +
        f.company_name +
        (f.symbol ? " · " + f.symbol : ""),
    })),
    ...data.events.map((e) => ({
      title: e.title,
      href:
        "/calendar?date=" +
        istDate(e.starts_at) +
        "&event=" +
        encodeURIComponent(e.id),
      type: data.state === "demo" ? "Demo event" : "Event",
    })),
    ...seriesFor(data.quotes).map(({ last: q }) => ({
      title: q.display_name,
      href: "/markets?symbol=" + encodeURIComponent(q.symbol),
      type: data.state === "demo" ? "Demo market" : "Market",
    })),
  ];
  return (
    <div className="site-shell">
      <a className="skip" href="#main-content">
        Skip to content
      </a>
      <Header active={active} entries={entries} />
      <main id="main-content">{children}</main>
      <BackToTop />
      <footer className="footer">
        <div className="width">
          <div className="footer-top">
            <div>
              <Brand />
              <p>Financial Markets. Simplified.</p>
              <p className="footer-social">
                <span>Follow us</span>
                {socialLinks.map(([name, href]) => (
                  <a key={name} href={href} target="_blank" rel="noopener">
                    {name} <ArrowUpRight size={12} />
                  </a>
                ))}
              </p>
              {(isBeta() || canIndex()) && <Install />}
            </div>
            <nav aria-label="Footer navigation">
              {[
                ["Markets", "/markets"],
                ["News", "/news"],
                ["IPOs", "/ipos"],
                ["Corporate Filings", "/filings"],
                ["Economic Calendar", "/calendar"],
                ["My Desk", "/my-desk"],
                ["Morning Desk", "/morning-desk"],
                ["Calculators", "/calculators"],
                ["Valuation Lab", "/valuation-lab"],
                ["Dictionary", "/dictionary"],
                ["Research", "/research"],
                ["Portfolio", "/portfolio"],
                ["Watchlist", "/watchlist"],
                ["Pro", "/premium"],
              ].map(([n, p]) => (
                <Link key={p} href={p}>
                  {n} <ArrowUpRight size={12} />
                </Link>
              ))}
            </nav>
          </div>
          <div className="footer-bottom">
            <small>© {new Date().getFullYear()} Filing Desk India</small>
            <nav aria-label="Policies">
              {process.env.NODE_ENV === "development" &&
                process.env.SOURCE_ARCHIVE_PATH && (
                  <a href="/download">Download project files</a>
                )}
              {[
                "editorial",
                "corrections",
                "privacy",
                "terms",
                "disclaimer",
                "advertising",
                "grievance",
                "contact",
              ].map((p) => (
                <Link key={p} href={"/policies/" + p}>
                  {p === "disclaimer"
                    ? "Financial disclaimer"
                    : p[0].toUpperCase() + p.slice(1)}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </footer>
    </div>
  );
}
export function DemoNotice() {
  return (
    <p className="demo-line">
      <b>Demo</b>
      <span>Illustrative headlines and figures. No live financial data.</span>
    </p>
  );
}
export async function Section({
  active,
  title,
  description,
  parent,
  children,
}: {
  active: string;
  title: string;
  description?: string;
  parent?: { title: string; href: string };
  children: ReactNode;
}) {
  const origin = siteOrigin();
  const breadcrumb =
    origin &&
    !isDemo() &&
    [
      "/news",
      "/ipos",
      "/filings",
      "/markets",
      "/calculators",
      "/valuation-lab",
      "/dictionary",
      "/research",
      "/calendar",
      "/premium",
    ].includes(active)
      ? {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { title: "Home", href: "/" },
            ...(parent ? [parent] : []),
            { title, href: "" },
          ].map((crumb, index) => ({
            "@type": "ListItem",
            name: crumb.title,
            position: index + 1,
            ...(crumb.href ? { item: new URL(crumb.href, origin).href } : {}),
          })),
        }
      : null;
  return (
    <Shell active={active}>
      {breadcrumb && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <div className="width section-frame">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <ChevronRight size={13} />
          {parent && (
            <>
              <Link href={parent.href}>{parent.title}</Link>
              <ChevronRight size={13} />
            </>
          )}
          <span>{title}</span>
        </nav>
        <div className="section-heading">
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </div>
        {children}
      </div>
    </Shell>
  );
}
export function Empty({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="empty">
      <Info size={22} />
      <h2>{title}</h2>
      <div>{children}</div>
    </div>
  );
}
export function DataState({ state }: { state: string }) {
  return state === "demo" ? (
    <DemoNotice />
  ) : state === "unavailable" ? (
    <p className="notice" role="status">
      The data service is temporarily unavailable. Please try again later.
    </p>
  ) : null;
}
