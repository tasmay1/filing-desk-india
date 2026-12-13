"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpenText, Calculator, Search } from "lucide-react";
import {
  GLOSSARY_CATEGORIES,
  GLOSSARY_ENTRIES,
  type GlossaryCategory,
} from "@/lib/dictionary";
import { TerminalPanel, PanelHead } from "./panel";
import { StatusBadge } from "./status-badge";

export function DictionaryClient({
  initialTerm = "",
}: {
  initialTerm?: string;
}) {
  const [query, setQuery] = useState(initialTerm);
  const [category, setCategory] = useState<"All" | GlossaryCategory>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter(
      (entry) =>
        (category === "All" || entry.category === category) &&
        (!q ||
          (entry.term + " " + entry.definition + " " + entry.category)
            .toLowerCase()
            .includes(q)),
    );
  }, [query, category]);

  return (
    <div className="stack">
      <TerminalPanel ariaLabel="Search financial dictionary">
        <PanelHead
          title="Search Terminology"
          icon={<BookOpenText size={15} />}
          meta={<StatusBadge tone="confirmed" label={`${filtered.length} terms`} />}
        />
        <div className="controls">
          <label className="finder" style={{ maxWidth: "none" }}>
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search financial dictionary"
              placeholder="Search terms, formulas, ratios, or concepts (e.g. OFS, WACC, YTM)…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          {(query || category !== "All") && (
            <button
              type="button"
              className="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
            >
              Reset
            </button>
          )}
        </div>
        <div className="controls" style={{ borderBottom: 0 }}>
          <div className="pills" role="group" aria-label="Glossary categories">
            <button
              type="button"
              className="pill"
              aria-pressed={category === "All"}
              onClick={() => setCategory("All")}
            >
              All ({GLOSSARY_ENTRIES.length})
            </button>
            {GLOSSARY_CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                className="pill"
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </TerminalPanel>

      {filtered.length ? (
        <div className="two-columns" style={{ marginTop: 0 }}>
          {filtered.map((entry) => (
            <article key={entry.id} id={entry.id} className="panel fd-panel pad">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 8,
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <StatusBadge tone="neutral" label={entry.category} />
              </div>
              <h2 style={{ marginBottom: 8 }}>{entry.term}</h2>
              <p style={{ lineHeight: 1.65, marginBottom: 10 }}>
                {entry.definition}
              </p>
              {entry.formula && (
                <div
                  style={{
                    padding: "8px 10px",
                    borderRadius: 8,
                    background: "var(--bg-secondary)",
                    border: "1px solid var(--border)",
                    fontFamily: "var(--font-geist-mono), monospace",
                    fontSize: 12,
                    marginBottom: 10,
                  }}
                >
                  <strong>Formula:</strong> {entry.formula}
                </div>
              )}
              <p className="muted" style={{ lineHeight: 1.6, marginBottom: 10 }}>
                <strong>Example:</strong> {entry.example}
              </p>
              {entry.calculatorHref && (
                <Link
                  href={entry.calculatorHref}
                  className="button"
                  style={{ marginTop: 4 }}
                >
                  <Calculator size={14} />
                  <span>{entry.calculatorLabel}</span>
                  <ArrowRight size={13} />
                </Link>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="panel pad">
          <p className="muted" style={{ margin: 0 }}>
            No glossary terms match &ldquo;{query}&rdquo;.
          </p>
        </div>
      )}
    </div>
  );
}
