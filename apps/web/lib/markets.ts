import type { Quote } from "@filing-desk/shared";

export type Series = { last: Quote; points: Quote[] };
// A price line should never join observations across providers or currencies.
export function seriesFor(quotes: Quote[]): Series[] {
  const groups = new Map<string, Series>();
  for (const quote of [...quotes].sort(
    (a, b) => Date.parse(b.observed_at) - Date.parse(a.observed_at),
  )) {
    if (
      !Number.isFinite(Date.parse(quote.observed_at)) ||
      !quote.value?.trim() ||
      !Number.isFinite(Number(quote.value))
    )
      continue;
    let series = groups.get(quote.symbol);
    if (!series) {
      series = { last: quote, points: [] };
      groups.set(quote.symbol, series);
    }
    const { last, points } = series;
    if (
      quote.source_id === last.source_id &&
      quote.currency === last.currency &&
      quote.frequency === last.frequency &&
      points.at(-1)?.observed_at !== quote.observed_at
    )
      points.push(quote);
  }
  return [...groups.values()].map(({ last, points }) => ({
    last,
    points: points.reverse(),
  }));
}

export const quoteNumber = (value: string | number) =>
  Number(value).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  });
export function change(value: string | null) {
  if (value == null || !Number.isFinite(Number(value))) return "—";
  const n = Number(value);
  return (n > 0 ? "+" : "") + n.toFixed(2) + "%";
}
export function coordinates(points: Quote[], w: number, h: number) {
  const values = points.map((q) => Number(q.value)),
    times = points.map((q) => Date.parse(q.observed_at));
  const min = Math.min(...values),
    max = Math.max(...values),
    span = times[times.length - 1] - times[0];
  return values.map((v, i) => ({
    x: span ? ((times[i] - times[0]) / span) * w : w / 2,
    y: max === min ? h / 2 : h - ((v - min) / (max - min)) * h,
  }));
}
