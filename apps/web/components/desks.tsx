"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, Clock3, Radar, Table2, List } from "lucide-react";
import type { Article, Filing } from "@filing-desk/shared";
import { Save, useLocalTopics } from "./personal";
import { Issuer } from "./identity";
import { Empty } from "./shell-client";
import { companyKey, companyPath, companyTags } from "@/lib/companies";
import {
  istTime,
  istDate,
  label,
  shortDate,
  storyBanner,
  safeUrl,
} from "@/lib/format";
import { StatusBadge } from "./terminal/status-badge";
import { FinancialTable, type Column } from "./terminal/financial-table";
import { useLocalJson, writeLocalValue } from "./terminal/use-storage";

function Search({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <input
      className="control"
      type="search"
      aria-label={placeholder}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

function Select({
  value,
  onChange,
  options,
  name,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  name: string;
}) {
  return (
    <select
      className="control"
      aria-label={name}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{name}</option>
      {options.map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );
}

const NEWS_TABS: { id: string; title: string; match: (cat: string) => boolean }[] = [
  { id: "", title: "All", match: () => true },
  {
    id: "indian_markets",
    title: "Indian Markets",
    match: (c) => ["indian_markets", "markets", "corporate"].includes(c),
  },
  {
    id: "global_markets",
    title: "Global Markets",
    match: (c) => c === "global_markets",
  },
  {
    id: "economy",
    title: "Economy",
    match: (c) => ["economy", "rbi", "government_policies"].includes(c),
  },
  { id: "banking", title: "Banking", match: (c) => c === "banking" },
  {
    id: "companies",
    title: "Companies",
    match: (c) => ["corporate", "companies", "corporate_announcements"].includes(c),
  },
  { id: "commodities", title: "Commodities", match: (c) => c === "commodities" },
  { id: "ipos", title: "IPOs", match: (c) => ["ipos", "ipo"].includes(c) },
  {
    id: "quarterly_results",
    title: "Corporate Results",
    match: (c) => ["quarterly_results", "financial_results"].includes(c),
  },
];

function estimateReadMinutes(a: Article) {
  const words = [a.headline, a.summary, a.what_happened, a.why_it_matters]
    .filter(Boolean)
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function NewsDesk({
  news,
  demo,
  interests,
  initialPersonal,
  initialCompany = "",
}: {
  news: Article[];
  demo: boolean;
  interests: string[];
  initialPersonal: boolean;
  initialCompany?: string;
}) {
  const localTopics = useLocalTopics(),
    topics = demo ? localTopics : interests;
  const [company, setCompany] = useState(initialCompany);
  const [breaking, setBreaking] = useState(false);
  const [personal, setPersonal] = useState(initialPersonal);
  const [tabCat, setTabCat] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [oldest, setOldest] = useState(false);

  function feed(enabled: boolean) {
    setPersonal(enabled);
    setCompany("");
    setBreaking(false);
    setCategory("");
    setTabCat("");
    setQuery("");
    window.history.replaceState(
      null,
      "",
      enabled ? "/news?feed=interests" : "/news",
    );
  }

  const activeTab = NEWS_TABS.find((t) => t.id === tabCat) ?? NEWS_TABS[0];

  const rows = news.filter(
    (a) =>
      (!company || companyTags(a.companies).some((c) => companyKey(c) === companyKey(company))) &&
      (!breaking || a.is_breaking) &&
      (!personal || !topics.length || topics.includes(a.category)) &&
      (!category || label(a.category) === category) &&
      activeTab.match(a.category) &&
      (a.headline + " " + a.summary + " " + a.companies.join(" "))
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  if (oldest) rows.reverse();

  return (
    <section className="panel stories">
      <div className="controls status-tabs fd-swipe-tabs" role="group" aria-label="News categories">
        {NEWS_TABS.map((t) => (
          <button
            key={t.id || "all"}
            type="button"
            className="pill"
            aria-pressed={tabCat === t.id}
            onClick={() => setTabCat(t.id)}
          >
            {t.title}
          </button>
        ))}
      </div>
      {(demo || topics.length > 0) && (
        <div className="controls status-tabs">
          <button
            className="pill"
            aria-pressed={!personal}
            onClick={() => feed(false)}
          >
            All stories
          </button>
          <button
            className="pill"
            aria-pressed={personal}
            onClick={() => feed(true)}
          >
            My interests
          </button>
          <Link href={demo ? "/profile" : "/account"}>Edit interests</Link>
        </div>
      )}
      {personal && (
        <p className="interest-list">
          {topics.length
            ? topics.map(label).join(" · ")
            : "Choose topics in your profile to filter this feed."}
        </p>
      )}
      <div className="controls">
        <Search value={query} onChange={setQuery} placeholder="Search news" />
        <Select
          value={category}
          onChange={setCategory}
          options={[...new Set(news.map((a) => label(a.category)))]}
          name="All categories"
        />
        <select
          className="control"
          aria-label="Sort news"
          value={oldest ? "old" : "new"}
          onChange={(e) => setOldest(e.target.value === "old")}
        >
          <option value="new">Newest first</option>
          <option value="old">Oldest first</option>
        </select>
        <Select
          value={company}
          onChange={(value) => {
            setCompany(value);
            const url = new URL(location.href);
            if (value) url.searchParams.set("company", value);
            else url.searchParams.delete("company");
            window.history.replaceState(null, "", url.pathname + url.search);
          }}
          name="All companies"
          options={[...new Set(news.flatMap((a) => companyTags(a.companies)))].sort()}
        />
        <button
          className="pill"
          aria-pressed={breaking}
          onClick={() => setBreaking(!breaking)}
        >
          Breaking only
        </button>
        {(query || category || breaking || company || tabCat) && (
          <button
            className="button"
            onClick={() => {
              setQuery("");
              setCategory("");
              setTabCat("");
              setCompany("");
              setBreaking(false);
              window.history.replaceState(
                null,
                "",
                personal ? "/news?feed=interests" : "/news",
              );
            }}
          >
            Reset filters
          </button>
        )}
      </div>
      {rows.length ? (
        <ul className="entries">
          {rows.map((a) => (
            <li className="entry" key={a.id}>
              <div
                className="story-photo"
                style={{
                  backgroundImage: 'url("' + storyBanner(a.category, a.headline) + '")',
                }}
              />
              <div className="story-body">
                <div className="story-meta">
                  <span className="tag">{label(a.category)}</span>
                  {a.is_breaking && <StatusBadge tone="breaking" label="Breaking" />}
                  {!demo && a.verified_at && (
                    <StatusBadge tone="verified" label="Verified" />
                  )}
                  <span className="fd-badge" data-tone="neutral">
                    <Clock3 size={10} aria-hidden="true" />
                    <span>{estimateReadMinutes(a)}m read</span>
                  </span>
                  <time dateTime={a.published_at}>
                    {shortDate(a.published_at, true)} ·{" "}
                    {istTime(a.published_at)} IST
                  </time>
                </div>
                <h2>
                  <Link href={"/news/" + a.slug}>{a.headline}</Link>
                </h2>
                <p>{a.summary}</p>
                {a.companies.length > 0 && (
                  <div className="pills" style={{ marginTop: 8 }}>
                    {companyTags(a.companies).map((c) => (
                      <Link key={c} href={companyPath(c)} className="pill">
                        {c}
                      </Link>
                    ))}
                  </div>
                )}
                <p className="note">
                  {a.source?.name}
                  {a.is_sponsored ? " · Sponsored" : ""}
                  {a.correction_note ? " · Updated with correction" : ""}
                </p>
              </div>
              <Save
                compact
                demo={demo}
                entry={{
                  id: a.id,
                  kind: "article",
                  title: a.headline,
                  href: "/news/" + a.slug,
                }}
              />
            </li>
          ))}
        </ul>
      ) : (
        <Empty
          title={news.length ? "No matching stories" : "News feed unavailable"}
        >
          <p>
            {news.length
              ? "Adjust the filters to see more stories."
              : "Published stories will appear when an authorized source is configured."}
          </p>
        </Empty>
      )}
    </section>
  );
}

const RADAR_CATEGORIES = [
  "Quarterly Results",
  "Large Orders",
  "Dividends",
  "Buybacks",
  "Stock Splits",
  "Bonus Issues",
  "Acquisitions",
  "Mergers",
  "Fundraising",
  "Management Changes",
  "Board Meetings",
  "Promoter Transactions",
  "Credit Rating Changes",
  "Shareholding Changes",
];

function categoryAliasMatch(filingCat: string, selectedLabel: string) {
  const l = label(filingCat).toLowerCase();
  const s = selectedLabel.toLowerCase();
  if (l === s) return true;
  if (s === "quarterly results" && l.includes("result")) return true;
  if (s === "large orders" && (l.includes("order") || l.includes("contract"))) return true;
  if (s === "board meetings" && l.includes("board")) return true;
  if (s === "management changes" && l.includes("management")) return true;
  if (s === "shareholding changes" && l.includes("shareholding")) return true;
  if (s === "credit rating changes" && l.includes("rating")) return true;
  if (s === "promoter transactions" && l.includes("promoter")) return true;
  return l.includes(s.replace(/s$/, ""));
}

type SavedFilingFilter = {
  id: string;
  label: string;
  query: string;
  sector: string;
  category: string;
};

type SavedBrowserItem = {
  id: string;
  title: string;
  kind: string;
};

export function FilingDesk({
  filings,
  initialQuery = "",
}: {
  filings: Filing[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [sector, setSector] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [view, setView] = useState<"feed" | "table">("feed");
  const [watchlistOnly, setWatchlistOnly] = useState(false);

  const savedPresets = useLocalJson<SavedFilingFilter[]>(
    "desk-saved-filing-filters",
    [],
    (v): v is SavedFilingFilter[] => Array.isArray(v),
  );
  const savedItems = useLocalJson<SavedBrowserItem[]>(
    "filing-desk-demo-saved",
    [],
    (v): v is SavedBrowserItem[] => Array.isArray(v),
  );
  const watchlistSymbols = savedItems
    .filter((i) => i.kind === "company")
    .map((i) => i.title.toUpperCase());

  const rows = filings.filter(
    (f) =>
      (!sector || f.sector === sector) &&
      (!category || categoryAliasMatch(f.category, category)) &&
      (!date || istDate(f.announced_at) === date) &&
      (!watchlistOnly ||
        (f.symbol && watchlistSymbols.includes(f.symbol.toUpperCase())) ||
        watchlistSymbols.some((sym) =>
          f.company_name.toUpperCase().includes(sym),
        )) &&
      (f.company_name + " " + f.title + " " + (f.symbol ?? ""))
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

  function saveCurrentPreset() {
    const parts = [query, sector, category].filter(Boolean);
    if (!parts.length) return;
    const preset: SavedFilingFilter = {
      id: String(Date.now()),
      label: parts.join(" · "),
      query,
      sector,
      category,
    };
    const next = [preset, ...savedPresets.filter((p) => p.label !== preset.label)].slice(0, 6);
    writeLocalValue("desk-saved-filing-filters", JSON.stringify(next));
  }

  const tableColumns: Column<Filing>[] = [
    {
      key: "company",
      label: "Company",
      sortValue: (f) => f.company_name,
      render: (f) => (
        <div>
          <Link href={companyPath(f.company_name)}>{f.company_name}</Link>
          {f.symbol && (
            <div className="muted" style={{ fontSize: 11 }}>
              {f.symbol}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "category",
      label: "Category",
      sortValue: (f) => label(f.category),
      render: (f) => <span className="tag">{label(f.category)}</span>,
    },
    {
      key: "title",
      label: "Announcement",
      sortValue: (f) => f.title,
      render: (f) => <Link href={"/filings/" + f.id}>{f.title}</Link>,
    },
    {
      key: "sector",
      label: "Sector",
      sortValue: (f) => f.sector ?? "",
      render: (f) => f.sector ?? "—",
    },
    {
      key: "time",
      label: "Announced (IST)",
      align: "right",
      sortValue: (f) => f.announced_at,
      render: (f) => `${istDate(f.announced_at)} ${istTime(f.announced_at)}`,
    },
    {
      key: "source",
      label: "Source",
      render: (f) =>
        safeUrl(f.document_url) ? (
          <a
            href={safeUrl(f.document_url)!}
            target="_blank"
            rel="noopener noreferrer"
          >
            Document ↗
          </a>
        ) : (
          <span className="muted">{f.source?.name ?? "—"}</span>
        ),
    },
  ];

  return (
    <section className="panel">
      <div className="controls status-tabs fd-swipe-tabs" role="group" aria-label="Filing Radar categories">
        <button
          type="button"
          className="pill"
          aria-pressed={!category}
          onClick={() => setCategory("")}
        >
          <Radar size={12} aria-hidden="true" /> All Filings
        </button>
        {RADAR_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            className="pill"
            aria-pressed={category === c}
            onClick={() => setCategory(category === c ? "" : c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="controls">
        <Search
          value={query}
          onChange={setQuery}
          placeholder="Search companies"
        />
        <Select
          value={sector}
          onChange={setSector}
          options={[
            ...new Set(
              filings
                .map((f) => f.sector)
                .filter((s): s is string => Boolean(s)),
            ),
          ]}
          name="All sectors"
        />
        <Select
          value={category}
          onChange={setCategory}
          options={[
            ...new Set([
              ...RADAR_CATEGORIES,
              ...filings.map((f) => label(f.category)),
            ]),
          ].sort()}
          name="All announcement types"
        />
        <input
          className="control"
          type="date"
          aria-label="Filing date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <button
          type="button"
          className="pill"
          aria-pressed={watchlistOnly}
          onClick={() => setWatchlistOnly((v) => !v)}
        >
          <Bookmark size={12} aria-hidden="true" /> Watchlist only
        </button>
        <div className="pills" role="group" aria-label="View format">
          <button
            type="button"
            className="pill"
            aria-pressed={view === "feed"}
            onClick={() => setView("feed")}
          >
            <List size={12} aria-hidden="true" /> Feed
          </button>
          <button
            type="button"
            className="pill"
            aria-pressed={view === "table"}
            onClick={() => setView("table")}
          >
            <Table2 size={12} aria-hidden="true" /> Table
          </button>
        </div>
        {(query || sector || category) && (
          <button
            type="button"
            className="button"
            onClick={saveCurrentPreset}
          >
            Save filter
          </button>
        )}
        {(date || query || sector || category || watchlistOnly) && (
          <button
            className="button"
            onClick={() => {
              setSector("");
              setQuery("");
              setCategory("");
              setDate("");
              setWatchlistOnly(false);
            }}
          >
            Reset filters
          </button>
        )}
      </div>

      {savedPresets.length > 0 && (
        <div className="controls" style={{ paddingBlock: 8 }}>
          <span className="muted" style={{ fontSize: 11 }}>Saved filters:</span>
          <div className="pills">
            {savedPresets.map((p) => (
              <button
                key={p.id}
                type="button"
                className="pill"
                onClick={() => {
                  setQuery(p.query);
                  setSector(p.sector);
                  setCategory(p.category);
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {rows.length ? (
        view === "table" ? (
          <FinancialTable
            rows={rows}
            columns={tableColumns}
            rowKey={(f) => f.id}
            caption="Corporate announcements table"
          />
        ) : (
          <ul className="entries">
            {rows.map((f) => (
              <li className="entry filing-row" key={f.id}>
                <Issuer name={f.company_name} />
                <div>
                  <span className="tag">{label(f.category)}</span>
                  <h2>
                    <Link href={"/filings/" + f.id}>{f.title}</Link>
                  </h2>
                  <p>
                    <Link href={companyPath(f.company_name)} className="link">
                      {f.company_name}
                    </Link>{" "}
                    · {f.sector ?? "Sector unavailable"}
                  </p>
                  <p>{f.summary}</p>
                  {safeUrl(f.document_url) && (
                    <div className="actions">
                      <a
                        href={safeUrl(f.document_url)!}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Original disclosure · {f.source?.name} ↗
                      </a>
                    </div>
                  )}
                </div>
                <time dateTime={f.announced_at}>
                  {istDate(f.announced_at)}
                  <br />
                  {istTime(f.announced_at)} IST
                </time>
              </li>
            ))}
          </ul>
        )
      ) : (
        <Empty
          title={
            filings.length ? "No matching filings" : "Filings feed unavailable"
          }
        >
          <p>
            {filings.length
              ? "Try a different company, category, or date."
              : "There are no verified disclosures yet."}
          </p>
        </Empty>
      )}
    </section>
  );
}
