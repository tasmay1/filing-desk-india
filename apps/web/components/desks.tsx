"use client";
import { useState } from "react";
import Link from "next/link";
import type { Article, Filing } from "@filing-desk/shared";
import { Save, useLocalTopics } from "./personal";
import { Issuer } from "./identity";
import { Empty } from "./shell-client";
import {
  istTime,
  istDate,
  label,
  shortDate,
  storyPhoto,
  safeUrl,
} from "@/lib/format";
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
  function feed(enabled: boolean) {
    setPersonal(enabled);
    setCompany("");
    setBreaking(false);
    setCategory("");
    setQuery("");
    window.history.replaceState(
      null,
      "",
      enabled ? "/news?feed=interests" : "/news",
    );
  }
  const [query, setQuery] = useState(""),
    [category, setCategory] = useState(""),
    [oldest, setOldest] = useState(false);
  const rows = news.filter(
    (a) =>
      (!company || a.companies.includes(company)) &&
      (!breaking || a.is_breaking) &&
      (!personal || !topics.length || topics.includes(a.category)) &&
      (!category || label(a.category) === category) &&
      (a.headline + " " + a.summary + " " + a.companies.join(" "))
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  if (oldest) rows.reverse();
  return (
    <section className="panel stories">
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
          options={[...new Set(news.flatMap((a) => a.companies))].sort()}
        />
        <button
          className="pill"
          aria-pressed={breaking}
          onClick={() => setBreaking(!breaking)}
        >
          Breaking only
        </button>
        {(query || category || breaking || company) && (
          <button
            className="button"
            onClick={() => {
              setQuery("");
              setCategory("");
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
                  backgroundImage: 'url("' + storyPhoto(a.category) + '")',
                }}
              />
              <div className="story-body">
                <div className="story-meta">
                  <span className="tag">{label(a.category)}</span>
                  <time dateTime={a.published_at}>
                    {shortDate(a.published_at, true)} ·{" "}
                    {istTime(a.published_at)} IST
                  </time>
                </div>
                <h2>
                  <Link href={"/news/" + a.slug}>{a.headline}</Link>
                </h2>
                <p>{a.summary}</p>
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
export function FilingDesk({
  filings,
  initialQuery = "",
}: {
  filings: Filing[];
  initialQuery?: string;
}) {
  const [query, setQuery] = useState(initialQuery),
    [sector, setSector] = useState(""),
    [category, setCategory] = useState(""),
    [date, setDate] = useState("");
  const rows = filings.filter(
    (f) =>
      (!sector || f.sector === sector) &&
      (!category || label(f.category) === category) &&
      (!date || istDate(f.announced_at) === date) &&
      (f.company_name + " " + f.title + " " + f.symbol)
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <section className="panel">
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
              "Quarterly Results",
              "Annual Report",
              "Major Order",
              "Acquisition",
              "Dividend",
              "Buyback",
              "Stock Split",
              "Bonus Issue",
              "Management Change",
              "Shareholding Disclosure",
              "Investor Presentation",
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
        {(date || query || sector || category) && (
          <button
            className="button"
            onClick={() => {
              setSector("");
              setQuery("");
              setCategory("");
              setDate("");
            }}
          >
            Reset filters
          </button>
        )}
      </div>
      {rows.length ? (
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
                  {f.company_name} · {f.sector ?? "Sector unavailable"}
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
      ) : (
        <Empty
          title={
            filings.length ? "No matching filings" : "Filings feed unavailable"
          }
        >
          <p>
            {filings.length
              ? "Try a different company or date."
              : "There are no verified disclosures yet."}
          </p>
        </Empty>
      )}
    </section>
  );
}
