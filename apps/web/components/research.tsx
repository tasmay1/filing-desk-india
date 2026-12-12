"use client";
import { useState } from "react";
import { queryLibrary, comparisons, type Passage } from "@/lib/research";
import { Search, BookOpenText } from "lucide-react";
export function Research({ rows }: { rows: Passage[] }) {
  const [query, setQuery] = useState(""),
    [kind, setKind] = useState("All"),
    [count, setCount] = useState(0);
  const [results, setResults] = useState<Passage[] | null | undefined>();
  const groups = comparisons(rows);
  function search(text: string, scope = kind) {
    if (count >= 20 || !text.trim()) return;
    setQuery(text);
    setKind(scope);
    setCount(count + 1);
    setResults(queryLibrary(rows, text, scope));
  }
  return (
    <div className="research-grid">
      <div className="stack">
        <section className="panel pad">
          <h2>Search the library</h2>
          <form
            className="research-form"
            onSubmit={(e) => {
              e.preventDefault();
              search(query);
            }}
          >
            <input
              aria-label="Research question"
              placeholder="What is an OFS?"
              maxLength={160}
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label="Search within"
              value={kind}
              onChange={(e) => {
                setKind(e.target.value);
                setResults(undefined);
              }}
            >
              {[
                "All",
                "Glossary",
                "Prospectuses",
                "Filings",
                "News",
                "Calendar",
              ].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
            <button className="button primary" disabled={count >= 20}>
              <Search size={16} /> Search
            </button>
          </form>
          <div className="examples">
            {["IPO", "DRHP", "CPI", "FOMC", "Payrolls"].map((q) => (
              <button
                key={q}
                disabled={count >= 20}
                onClick={() => search(q, "All")}
              >
                {q}
              </button>
            ))}
          </div>
          <small>
            {20 - count} searches left on this page · Local search · ₹0 AI cost
          </small>
        </section>
        <section className="panel pad evidence" aria-live="polite">
          <h2>
            {results === undefined ? "From the glossary" : "Source matches"}
          </h2>
          {results === null ? (
            <p>
              This tool cannot recommend investments or provide grey market
              prices. Search for a reported fact or a financial term.
            </p>
          ) : results?.length === 0 ? (
            <p>
              No verified matches. Try another term or select a different source
              type.
            </p>
          ) : (
            (results ?? rows.slice(3, 5)).map((p, i) => (
              <article key={i}>
                <span className="tag">{p.kind}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
                <a
                  className="link"
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {p.citation} ↗
                </a>
              </article>
            ))
          )}
        </section>
      </div>
      <aside className="stack">
        <section className="panel pad evidence">
          <BookOpenText size={24} />
          <h2>What’s included</h2>
          {["Glossary", "Prospectuses", "Filings", "News", "Calendar"].map(
            (k) => (
              <div className="source-count" key={k}>
                <span>{k}</span>
                <b>{rows.filter((p) => p.kind === k).length}</b>
              </div>
            ),
          )}
          <p>
            Counts refer to passages. Search uses published records and
            editorial definitions. Your question stays in this browser. External
            AI is off.
          </p>
        </section>
        <section className="panel pad evidence">
          <h2>Compare companies</h2>
          {groups.length ? (
            groups.map(([first, ...rest], n) => (
              <article key={n}>
                <h3>
                  {first.metric!.name} · {first.metric!.period}
                </h3>
                <p>
                  {first.metric!.basis} · {first.metric!.unit}
                </p>
                {[first, ...rest].map((p, i) => (
                  <p key={i}>
                    {p.company} · <b>{p.metric!.value}</b>
                    <br />
                    <a className="link" href={p.url}>
                      {p.citation} ↗
                    </a>
                  </p>
                ))}
              </article>
            ))
          ) : (
            <p>
              Comparisons appear when two companies report the same metric for
              the same period, units and accounting basis, with page citations.
            </p>
          )}
        </section>
      </aside>
    </div>
  );
}
