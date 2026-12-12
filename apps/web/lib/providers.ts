// Only normalize an approved server-side provider payload. Delayed values retain their original observation time.
export const coverage = {
  indianIndex: ["NIFTY 50", "SENSEX", "NIFTY BANK"],
  sector: ["NIFTY IT", "NIFTY AUTO"],
  equity: ["NSE", "BSE"],
  metal: ["GOLD", "SILVER"],
  international: ["S&P 500", "NIKKEI 225"],
} as const;
export type Frequency = "real_time" | "delayed" | "end_of_day";
export interface MarketAdapter<T> {
  normalize(raw: T): Record<string, unknown>;
}
export const licensedJson: MarketAdapter<Record<string, unknown>> = {
  normalize(raw) {
    if (
      typeof raw.frequency !== "string" ||
      !["real_time", "delayed", "end_of_day"].includes(raw.frequency) ||
      typeof raw.symbol !== "string" ||
      !/^[A-Za-z0-9&:._ -]{1,64}$/.test(raw.symbol) ||
      typeof raw.value !== "string" ||
      !/^\d{1,14}(\.\d{1,8})?$/.test(raw.value) ||
      Number(raw.value) <= 0 ||
      typeof raw.observed_at !== "string" ||
      !/(Z|[+-]\d\d:\d\d)$/.test(raw.observed_at) ||
      !Number.isFinite(Date.parse(raw.observed_at)) ||
      Date.parse(raw.observed_at) > Date.now()
    )
      throw Error("INVALID_QUOTE");
    return raw;
  },
};
export const normalizeQuote = licensedJson.normalize;
