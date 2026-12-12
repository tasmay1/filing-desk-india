"use client";
import { useState } from "react";
import Link from "next/link";
import type { Article, Ipo, Filing } from "@filing-desk/shared";
import { Empty } from "./shell-client";
import {
  istTime,
  istDate,
  label,
  money,
  ipoStatus,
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
export function NewsDesk({ news }: { news: Article[] }) {
  const [query, setQuery] = useState(""),
    [category, setCategory] = useState("");
  const rows = news.filter(
    (a) =>
      (!category || label(a.category) === category) &&
      (a.headline + " " + a.summary + " " + a.companies.join(" "))
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <section className="panel">
      <div className="controls">
        <Search value={query} onChange={setQuery} placeholder="Search news" />
        <Select
          value={category}
          onChange={setCategory}
          options={[...new Set(news.map((a) => label(a.category)))]}
          name="All categories"
        />
      </div>
      {rows.length ? (
        <ul className="entries">
          {rows.map((a) => (
            <li className="entry" key={a.id}>
              <div>
                <span className="tag">{label(a.category)}</span>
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
              <time dateTime={a.published_at}>
                {istDate(a.published_at)}
                <br />
                {istTime(a.published_at)} IST
              </time>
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
export function IpoDesk({ ipos }: { ipos: Ipo[] }) {
  const [status, setStatus] = useState("All IPOs"),
    [segment, setSegment] = useState("All segments"),
    [query, setQuery] = useState("");
  const rows = ipos.filter(
    (i) =>
      (status === "All IPOs" || ipoStatus(i.status) === status) &&
      (segment === "All segments" ||
        (i.segment === "sme" ? "SME" : "Mainboard") === segment) &&
      i.company_name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <section className="panel">
      <div className="controls">
        <div className="pills" role="group" aria-label="Issue status">
          {[
            "All IPOs",
            "Open",
            "Upcoming",
            "Closed",
            "Allotment awaited",
            "Upcoming listings",
            "Recently listed",
          ].map((s) => (
            <button
              className="pill"
              key={s}
              aria-pressed={s === status}
              onClick={() => setStatus(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
      <div className="controls">
        <div className="pills" role="group" aria-label="IPO segment">
          {["All segments", "Mainboard", "SME"].map((s) => (
            <button
              className="pill"
              key={s}
              aria-pressed={segment === s}
              onClick={() => setSegment(s)}
            >
              {s}
            </button>
          ))}
        </div>
        <Search value={query} onChange={setQuery} placeholder="Search IPOs" />
      </div>
      {rows.length ? (
        <div
          className="table-scroll"
          role="region"
          aria-label="IPO comparison"
          tabIndex={0}
        >
          <table className="table">
            <thead>
              <tr>
                {[
                  "Company",
                  "Segment",
                  "Status",
                  "Price band",
                  "Lot size",
                  "Minimum investment",
                  "Issue dates",
                ].map((t) => (
                  <th key={t} scope="col">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((i) => (
                <tr key={i.id}>
                  <td>
                    <Link href={"/ipos/" + i.slug}>{i.company_name}</Link>
                  </td>
                  <td>{i.segment === "sme" ? "SME" : "Mainboard"}</td>
                  <td>
                    <span className="tag">{ipoStatus(i.status)}</span>
                  </td>
                  <td>
                    {i.price_low == null
                      ? "Unavailable"
                      : money(i.price_low) + "–" + money(i.price_high)}
                  </td>
                  <td>{i.lot_size ?? "—"}</td>
                  <td>
                    {i.price_high && i.lot_size
                      ? money(i.price_high * i.lot_size)
                      : "Unavailable"}
                  </td>
                  <td>
                    {i.open_date ?? "Unconfirmed"} –{" "}
                    {i.close_date ?? "Unconfirmed"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty
          title={ipos.length ? "No matching IPOs" : "IPO data unavailable"}
        >
          <p>
            {ipos.length
              ? "Choose a different segment or issue status."
              : "Verified offer details will appear after an authorized source is configured."}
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
          options={[...new Set(filings.map((f) => label(f.category)))]}
          name="All announcement types"
        />
        <input
          className="control"
          type="date"
          aria-label="Filing date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      {rows.length ? (
        <ul className="entries">
          {rows.map((f) => (
            <li className="entry" key={f.id}>
              <div>
                <span className="tag">{label(f.category)}</span>
                <h2>{f.title}</h2>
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
            Original disclosures and summaries appear after verification and
            source authorization.
          </p>
        </Empty>
      )}
    </section>
  );
}
