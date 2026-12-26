import Link from "next/link";
import type { Metadata } from "next";
import { Building2, ArrowRight } from "lucide-react";
import { Section, DataState } from "@/components/shell";
import { TerminalPanel, PanelHead, UnavailableModule } from "@/components/terminal/panel";
import { Issuer } from "@/components/identity";
import { companyTagDesk, desk } from "@/lib/data";
import { companyIndex, companyKey, companyTags } from "@/lib/companies";
import { companyProfiles } from "@/lib/company-profiles";
import { firstLetter, letters, listedAsOf, listedCompanies } from "@/lib/listed";
import { canIndex } from "@/lib/config";
import { shortDate } from "@/lib/format";

export const dynamic = "force-dynamic";
const pageSize = 100;
type Search = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: Search }): Promise<Metadata> {
  const plain = !Object.keys(await searchParams).length;
  return {
    title: "Indian Listed Companies: News, Filings & Results",
    alternates: { canonical: "/companies" },
    // Searches and letter pages are for readers. Only the main page belongs in search engines.
    ...(plain ? {} : { robots: { index: false, follow: canIndex() } }),
    description:
      "Find an Indian listed company and see its news, corporate filings, quarterly results, annual reports and investor relations pages in one place.",
  };
}

export default async function CompaniesDirectoryPage({ searchParams }: { searchParams: Search }) {
  const [live, tags, params] = await Promise.all([desk(), companyTagDesk(), searchParams]);
  const data = { ...tags, ipos: live.ipos, state: live.state };
  const text = (key: string) => (typeof params[key] === "string" ? params[key].trim() : "");
  const query = text("q").slice(0, 80);
  const letter = !query && letters.includes(text("letter")) ? text("letter") : "";

  const { names, keyOf } = companyIndex(data, companyProfiles);
  const profiles = new Map(companyProfiles.map((p) => [companyKey(p.name), p]));
  const counts = new Map<string, { news: number; filings: number; ipo: boolean }>();
  const count = (name: string) => {
    const key = keyOf(name);
    if (!counts.has(key)) counts.set(key, { news: 0, filings: 0, ipo: false });
    return counts.get(key)!;
  };
  for (const a of data.news)
    for (const key of new Set(companyTags(a.companies).map(keyOf))) count(key).news++;
  for (const f of data.filings) count(f.company_name).filings++;
  for (const i of data.ipos) count(i.company_name).ipo = true;

  const all = new Map([...listedCompanies].map(([key, c]) => [key, c.name]));
  for (const [key, name] of names) all.set(key, name);
  const wanted = companyKey(query);
  const matches = [...(query || letter ? all : names)].filter(([key, name]) =>
    query
      ? name.toLowerCase().includes(query.toLowerCase()) ||
        (wanted !== "" && (key.includes(wanted) || key === keyOf(query))) ||
        profiles.get(key)?.symbol.toLowerCase().startsWith(query.toLowerCase())
      : !letter || firstLetter(name) === letter,
  );
  matches.sort(([, a], [, b]) => a.localeCompare(b, "en-IN"));
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.min(pages, Math.max(1, Number.parseInt(text("page"), 10) || 1));
  const shown = matches.slice((page - 1) * pageSize, page * pageSize);
  const pageHref = (n: number) =>
    "/companies?" + new URLSearchParams({ ...(query ? { q: query } : letter ? { letter } : {}), page: String(n) });
  const total = all.size.toLocaleString("en-IN");

  return (
    <Section
      active="/companies"
      title="Companies"
      description={`${total} Indian companies, one page each for news, filings, results and annual reports.`}
    >
      <DataState state={data.state} />
      <form className="company-search" role="search" action="/companies">
        <label htmlFor="company-q">Find a company</label>
        <div>
          <input
            id="company-q"
            name="q"
            type="search"
            maxLength={80}
            defaultValue={query}
            placeholder="Company name"
          />
          <button type="submit" className="button primary">Search</button>
        </div>
      </form>
      <nav className="company-letters" aria-label="Companies by first letter">
        {letters.map((l) => (
          <Link key={l} href={"/companies?letter=" + l} prefetch={false} aria-current={l === letter ? "page" : undefined}>
            {l}
          </Link>
        ))}
      </nav>
      <TerminalPanel ariaLabel="Company directory">
        <PanelHead
          title={query ? "Matching companies" : letter ? `Companies: ${letter}` : "With news or reports"}
          icon={<Building2 size={15} />}
          meta={
            <span className="fd-badge">
              {matches.length.toLocaleString("en-IN")} {matches.length === 1 ? "company" : "companies"}
            </span>
          }
        />
        {shown.length ? (
          <ul className="panel-rows">
            {shown.map(([key, name]) => {
              const c = counts.get(key);
              const listed = listedCompanies.get(key);
              const summary = [
                c?.news && `${c.news} ${c.news === 1 ? "story" : "stories"}`,
                c?.filings && `${c.filings} ${c.filings === 1 ? "filing" : "filings"}`,
                c?.ipo && "IPO record",
                profiles.has(key) && "Company reports",
              ].filter(Boolean);
              return (
                <li key={key}>
                  <Link href={"/companies/" + encodeURIComponent(key)} prefetch={false}>
                    <Issuer name={name} />
                    <span className="row-body">
                      <strong>{name}</strong>
                      <small>{summary.join(" · ") || listed?.city}</small>
                    </span>
                    <ArrowRight size={15} />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="fd-panel-body">
            <UnavailableModule
              title={query ? "No matching company" : "No companies here"}
              reason="Try part of the registered company name."
            />
          </div>
        )}
      </TerminalPanel>
      {pages > 1 && (
        <nav className="company-pages" aria-label="Pages">
          {page > 1 ? <Link className="button" href={pageHref(page - 1)}>Previous</Link> : <span />}
          <span>Page {page} of {pages}</span>
          {page < pages ? <Link className="button" href={pageHref(page + 1)}>Next</Link> : <span />}
        </nav>
      )}
      <p className="note">
        Listed companies come from the GLEIF register, {shortDate(listedAsOf + "T00:00:00Z", true)}. A few listed
        companies are missing and a few shown may have left an exchange. This is not an NSE or BSE list.
      </p>
    </Section>
  );
}
