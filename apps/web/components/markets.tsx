"use client";
import { useState } from "react";
import { ChartNoAxesCombined, Search } from "lucide-react";
import { change, coordinates, quoteNumber, type Series } from "@/lib/markets";
import { istTime, label, shortDate, safeUrl } from "@/lib/format";
import { Sparkline } from "./sparkline";

function Chart({ series, demo }: { series: Series; demo: boolean }) {
  const [cursor, setCursor] = useState<number | null>(null),
    [range, setRange] = useState(0);
  const { last } = series;
  const points = series.points.filter(
    (q) =>
      !range ||
      Date.parse(last.observed_at) - Date.parse(q.observed_at) <= range * 60000,
  );
  const current =
    cursor === null ? points.length - 1 : Math.min(cursor, points.length - 1);
  const q = points[current],
    values = points.map((p) => Number(p.value)),
    xy = coordinates(points, 800, 218);
  const time = (s: string) => shortDate(s) + " · " + istTime(s);
  const high = Math.max(...values),
    low = Math.min(...values);
  const path = xy
    .map(({ x, y }) => x.toFixed(1) + "," + y.toFixed(1))
    .join(" ");
  const color = Number(last.change_percent) < 0 ? "down" : "up";
  return (
    <section className="panel pad quote-view" data-trend={color}>
      <div className="chart-title">
        <div>
          <h2>{last.display_name}</h2>
          <p>
            {demo ? "Illustrative data" : label(last.frequency)} ·{" "}
            {last.source?.name}
          </p>
        </div>
        <div role="group" className="pills" aria-label="Observation range">
          {(
            [
              [30, "30m"],
              [60, "1h"],
              [1440, "1d"],
              [0, "All"],
            ] as const
          ).map(([r, name]) => (
            <button
              key={name}
              className="pill"
              aria-pressed={r === range}
              onClick={() => {
                setRange(r);
                setCursor(null);
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="quote-value">
        <strong>
          {quoteNumber(q.value)} {q.currency}
        </strong>
        <span data-trend={Number(q.change_percent) < 0 ? "down" : "up"}>
          {change(q.change_percent)}
        </span>
      </div>
      <p>
        {shortDate(q.observed_at, true)} · {istTime(q.observed_at)} IST
      </p>
      {points.length > 1 ? (
        <>
          <div
            className="chart-plot"
            role="slider"
            aria-label="Inspect market observations"
            aria-valuemin={1}
            aria-valuemax={points.length}
            aria-valuenow={current + 1}
            aria-valuetext={time(q.observed_at) + " " + q.value}
            tabIndex={0}
            onKeyDown={(e) => {
              if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
                e.preventDefault();
                setCursor(
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? null
                      : Math.max(
                          0,
                          Math.min(
                            points.length - 1,
                            current + (e.key === "ArrowRight" ? 1 : -1),
                          ),
                        ),
                );
              }
            }}
            onPointerMove={(e) => {
              const box = e.currentTarget.getBoundingClientRect(),
                x = (800 * (e.clientX - box.left)) / box.width;
              setCursor(
                xy.reduce(
                  (best, p, i) =>
                    Math.abs(p.x - x) < Math.abs(xy[best].x - x) ? i : best,
                  0,
                ),
              );
            }}
            onPointerLeave={() => setCursor(null)}
            onBlur={() => setCursor(null)}
          >
            <svg
              aria-hidden="true"
              viewBox="0 -10 800 238"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                  <stop stopColor="currentColor" stopOpacity=".24" />
                  <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
                </linearGradient>
              </defs>
              {[0, 54.5, 109, 163.5, 218].map((y) => (
                <line
                  key={y}
                  y1={y}
                  y2={y}
                  x1={0}
                  x2={800}
                  stroke="var(--line)"
                  strokeDasharray="5 6"
                />
              ))}
              <polygon
                points={"0,228 " + path + " 800,228"}
                fill="url(#area)"
              />
              <polyline
                points={path}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
              />
              <line
                x1={xy[current].x}
                x2={xy[current].x}
                y1="0"
                y2="228"
                stroke="currentColor"
                strokeDasharray="4 4"
              />
            </svg>
            <i
              style={{
                left: xy[current].x / 8 + "%",
                top: (xy[current].y + 10) / 2.38 + "%",
              }}
            />
          </div>
          <div className="chart-scale">
            <span>{time(points[0].observed_at)}</span>
            <span>{time(last.observed_at)}</span>
          </div>
        </>
      ) : (
        <p className="notice">
          Select a longer range for more observations. Two points are needed to
          draw a chart.
        </p>
      )}
      <dl className="facts chart-facts">
        {[
          ["Range low", quoteNumber(low)],
          ["Range high", quoteNumber(high)],
          ["Observations", points.length],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className="note">
        Range ends at the latest observation. Changes reflect the percentage
        reported at each observation.{" "}
        {safeUrl(last.source?.homepage_url) && (
          <a href={safeUrl(last.source?.homepage_url)!} className="link">
            View source
          </a>
        )}
      </p>
    </section>
  );
}
export function Markets({
  series,
  symbol,
  demo,
}: {
  series: Series[];
  symbol?: string;
  demo: boolean;
}) {
  const [active, setActive] = useState(symbol),
    [query, setQuery] = useState("");
  const selected = series.find((s) => s.last.symbol === active) ?? series[0];
  const results = series.filter(({ last: q }) =>
    (q.symbol + " " + q.display_name)
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  );
  return (
    <div className="market-grid">
      <Chart key={selected.last.symbol} series={selected} demo={demo} />
      <section className="panel instrument-list">
        <div className="panel-head">
          <h2>
            <ChartNoAxesCombined size={19} />
            Instruments
          </h2>
          <span className="tag">{results.length}</span>
        </div>
        <label className="finder">
          <Search size={16} />
          <input
            type="search"
            aria-label="Find instrument"
            value={query}
            placeholder="Find an instrument"
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <div>
          {results.map((s) => {
            const q = s.last;
            return (
              <button
                key={q.symbol}
                aria-pressed={selected === s}
                data-trend={Number(q.change_percent) < 0 ? "down" : "up"}
                onClick={() => {
                  setActive(q.symbol);
                  window.history.replaceState(
                    null,
                    "",
                    "?symbol=" + encodeURIComponent(q.symbol),
                  );
                  if (window.innerWidth < 850)
                    document.querySelector(".quote-view")?.scrollIntoView();
                }}
              >
                <b>{q.display_name}</b>
                <Sparkline series={s} />
                <span>
                  {quoteNumber(q.value)}
                  <small>{change(q.change_percent)}</small>
                </span>
              </button>
            );
          })}
          {!results.length && (
            <div className="empty">
              <p>No matching instruments.</p>
              <button className="button" onClick={() => setQuery("")}>
                Clear search
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
