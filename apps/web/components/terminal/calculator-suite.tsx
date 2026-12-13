"use client";

import { useMemo, useState } from "react";
import { RotateCcw, Share2, Star, Check } from "lucide-react";
import {
  EXT_CALCULATORS,
  EXT_CATEGORIES,
  calculateExtended,
  type ExtCalcOutput,
  type ExtCalculatorId,
  type ExtCategory,
} from "@filing-desk/shared";
import { money } from "@/lib/format";
import { TerminalPanel, PanelHead } from "./panel";
import { StatusBadge } from "./status-badge";
import { useLocalJson, writeLocalValue } from "./use-storage";

const FAV_KEY = "desk-calc-favourites";

function formatPrimary(out: ExtCalcOutput) {
  if (out.unit === "INR") return money(out.primaryValue);
  if (out.unit === "PCT") return `${out.primaryValue.toFixed(2)}%`;
  if (out.unit === "YEARS") return `${out.primaryValue.toFixed(2)} yrs`;
  return `${out.primaryValue.toFixed(2)}×`;
}

export function CalculatorSuite({
  initialCategory = "investment",
  initialToolId,
}: {
  initialCategory?: ExtCategory;
  initialToolId?: ExtCalculatorId;
}) {
  const initialMeta =
    EXT_CALCULATORS.find((c) => c.id === initialToolId) ??
    EXT_CALCULATORS.find((c) => c.category === initialCategory) ??
    EXT_CALCULATORS[0];

  const [category, setCategory] = useState<ExtCategory>(initialMeta.category);
  const [toolId, setToolId] = useState<ExtCalculatorId>(initialMeta.id);
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initialMeta.fields.map((f) => [f.key, String(f.defaultValue)]),
    ),
  );
  const [copied, setCopied] = useState(false);

  const favourites = useLocalJson<string[]>(
    FAV_KEY,
    [],
    (v): v is string[] => Array.isArray(v),
  );

  const meta =
    EXT_CALCULATORS.find((c) => c.id === toolId) ?? EXT_CALCULATORS[0];
  const toolsInCategory = EXT_CALCULATORS.filter(
    (c) => c.category === category,
  );

  function selectTool(id: ExtCalculatorId) {
    const nextMeta = EXT_CALCULATORS.find((c) => c.id === id);
    if (!nextMeta) return;
    setCategory(nextMeta.category);
    setToolId(id);
    setValues(
      Object.fromEntries(
        nextMeta.fields.map((f) => [f.key, String(f.defaultValue)]),
      ),
    );
    setCopied(false);
  }

  function selectCategory(cat: ExtCategory) {
    setCategory(cat);
    const first = EXT_CALCULATORS.find((c) => c.category === cat);
    if (first) selectTool(first.id);
  }

  function toggleFav(id: string) {
    const next = favourites.includes(id)
      ? favourites.filter((x) => x !== id)
      : [id, ...favourites].slice(0, 12);
    writeLocalValue(FAV_KEY, JSON.stringify(next));
  }

  const { output, error } = useMemo(() => {
    try {
      const numeric: Record<string, number> = {};
      for (const f of meta.fields) {
        const raw = values[f.key] ?? "";
        if (raw.trim() === "") throw new Error("Complete all inputs.");
        numeric[f.key] = Number(raw);
      }
      return { output: calculateExtended(meta.id, numeric), error: "" };
    } catch (e) {
      return {
        output: null,
        error: e instanceof Error ? e.message : "Invalid inputs.",
      };
    }
  }, [meta, values]);

  async function shareScenario() {
    const url = new URL(window.location.href);
    url.searchParams.set("suite", meta.id);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  const maxSeriesAbs = output?.series?.length
    ? Math.max(1, ...output.series.map((s) => Math.abs(s.value)))
    : 1;

  return (
    <div className="stack" style={{ marginTop: 24 }}>
      <TerminalPanel ariaLabel="Extended financial calculator suite">
        <PanelHead
          title="Terminal Calculator & Valuation Suite"
          badge={<StatusBadge tone="confirmed" label={`${EXT_CALCULATORS.length} tools`} />}
        />
        <div className="controls status-tabs fd-swipe-tabs" role="group" aria-label="Calculator categories">
          {EXT_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className="pill"
              aria-pressed={category === c.id}
              onClick={() => selectCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        {favourites.length > 0 && (
          <div className="controls" style={{ paddingBlock: 8 }}>
            <span className="muted" style={{ fontSize: 11 }}>
              Favourites:
            </span>
            <div className="pills">
              {favourites.map((favId) => {
                const fav = EXT_CALCULATORS.find((c) => c.id === favId);
                return fav ? (
                  <button
                    key={fav.id}
                    type="button"
                    className="pill"
                    aria-pressed={toolId === fav.id}
                    onClick={() => selectTool(fav.id)}
                  >
                    <Star size={11} fill="currentColor" aria-hidden="true" />{" "}
                    {fav.name}
                  </button>
                ) : null;
              })}
            </div>
          </div>
        )}

        <div className="controls">
          <div className="pills" role="group" aria-label="Select suite tool">
            {toolsInCategory.map((t) => (
              <button
                key={t.id}
                type="button"
                className="pill"
                aria-pressed={toolId === t.id}
                onClick={() => selectTool(t.id)}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <div className="fd-panel-body">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              marginBottom: 16,
            }}
          >
            <h3 style={{ margin: 0 }}>{meta.name}</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button
                type="button"
                className="button"
                aria-pressed={favourites.includes(meta.id)}
                onClick={() => toggleFav(meta.id)}
              >
                <Star
                  size={13}
                  fill={favourites.includes(meta.id) ? "currentColor" : "none"}
                />
                {favourites.includes(meta.id) ? "Favourited" : "Favourite"}
              </button>
              <button type="button" className="button" onClick={shareScenario}>
                {copied ? <Check size={13} /> : <Share2 size={13} />}
                {copied ? "Link copied" : "Share"}
              </button>
              <button
                type="button"
                className="button"
                onClick={() => selectTool(meta.id)}
              >
                <RotateCcw size={13} /> Reset
              </button>
            </div>
          </div>

          <div className="two-columns" style={{ marginTop: 0 }}>
            <div className="form">
              {meta.fields.map((f) => (
                <div key={f.key} style={{ display: "grid", gap: 6 }}>
                  <label>
                    <span>{f.label}</span>
                    <input
                      type="number"
                      min={f.min}
                      max={f.max}
                      step={f.step}
                      value={values[f.key] ?? ""}
                      onChange={(e) =>
                        setValues({ ...values, [f.key]: e.target.value })
                      }
                    />
                  </label>
                  {f.slider && (
                    <input
                      type="range"
                      aria-label={`${f.label} slider`}
                      min={f.min}
                      max={Math.min(f.max, f.defaultValue * 4 || 100)}
                      step={f.step}
                      value={Number(values[f.key] ?? f.defaultValue)}
                      onChange={(e) =>
                        setValues({ ...values, [f.key]: e.target.value })
                      }
                      style={{ padding: 0, border: 0 }}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="result">
              {error ? (
                <p role="alert" style={{ color: "var(--market-down)", margin: 0 }}>
                  {error}
                </p>
              ) : output ? (
                <>
                  <small>{output.primaryLabel}</small>
                  <strong className="price">{formatPrimary(output)}</strong>
                  <dl className="facts" style={{ marginTop: 12 }}>
                    {output.metrics.map((m) => (
                      <div key={m.label}>
                        <dt>{m.label}</dt>
                        <dd>{m.value}</dd>
                      </div>
                    ))}
                  </dl>
                  {output.series && output.series.length > 0 && (
                    <div className="bars" style={{ marginTop: 16 }}>
                      {output.series.map((pt) => (
                        <div key={pt.label}>
                          <span>{pt.label}</span>
                          <meter
                            min={0}
                            max={maxSeriesAbs}
                            value={Math.abs(pt.value)}
                          />
                          <span>{money(pt.value)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div
                    style={{
                      marginTop: 14,
                      paddingTop: 12,
                      borderTop: "1px solid var(--border)",
                      fontSize: 12,
                      display: "grid",
                      gap: 6,
                    }}
                  >
                    <div>
                      <strong>Formula:</strong>{" "}
                      <code>{output.formula}</code>
                    </div>
                    <div>
                      <strong>Explanation:</strong> {output.explanation}
                    </div>
                    <div className="muted">
                      <strong>Assumptions:</strong> {output.assumptions}
                    </div>
                    <div className="muted">
                      <strong>Limitations:</strong> {output.limitations}
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </div>
      </TerminalPanel>
    </div>
  );
}
