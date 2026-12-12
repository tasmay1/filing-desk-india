export type Source = {
  id: string;
  name: string;
  homepage_url: string;
  reliability: string;
};
export type Article = {
  id: string;
  slug: string;
  headline: string;
  summary: string;
  category: string;
  source_id: string;
  source_url: string;
  what_happened: string | null;
  why_it_matters: string | null;
  companies: string[];
  sectors: string[];
  important_numbers: { label: string; value: string }[];
  is_breaking: boolean;
  is_sponsored: boolean;
  sponsor_disclosure: string | null;
  correction_note: string | null;
  published_at: string;
  updated_at: string;
  status: string;
  source?: Source;
};
export type Ipo = {
  id: string;
  slug: string;
  company_name: string;
  description: string | null;
  segment: string;
  status: string;
  exchange: string | null;
  open_date: string | null;
  close_date: string | null;
  allotment_date: string | null;
  listing_date: string | null;
  price_low: number | null;
  price_high: number | null;
  lot_size: number | null;
  minimum_lots?: number | null;
  issue_size_rupees: number | null;
  fresh_issue_rupees: number | null;
  offer_for_sale_rupees: number | null;
  promoters: string[];
  lead_managers: string[];
  registrar: string | null;
  purpose: string | null;
  rhp_url: string | null;
  drhp_url: string | null;
  official_allotment_url: string | null;
  financials: Record<string, unknown>;
  strengths: string[];
  risks: string[];
  source_id: string;
  source_url: string;
  verified_at: string;
  source?: Source;
};
export type Filing = {
  id: string;
  company_name: string;
  symbol: string | null;
  sector: string | null;
  category: string;
  title: string;
  summary: string;
  document_url: string;
  source_id: string;
  announced_at: string;
  verified_at: string;
  source?: Source;
};
export type CalendarEvent = {
  id: string;
  title: string;
  category: string;
  region: string;
  importance: string;
  starts_at: string;
  ends_at: string | null;
  previous_value: string | null;
  consensus_value: string | null;
  actual_value: string | null;
  source_id: string;
  source_url: string;
  verified_at: string;
  source?: Source;
};
export type Quote = {
  symbol: string;
  display_name: string;
  value: string;
  change_percent: string | null;
  currency: string | null;
  frequency: string;
  observed_at: string;
  source_id: string;
  source?: Source;
};
export type Subscription = {
  id: string;
  ipo_id: string;
  observed_at: string;
  verified_at: string;
  retail_multiple: number | null;
  qib_multiple: number | null;
  nii_multiple: number | null;
  employee_multiple: number | null;
  total_multiple: number | null;
};
export type Desk = {
  state: "available" | "unconfigured" | "unavailable" | "demo";
  news: Article[];
  ipos: Ipo[];
  filings: Filing[];
  events: CalendarEvent[];
  quotes: Quote[];
};
export const blankDesk = (state: Desk["state"]): Desk => ({
  state,
  news: [],
  ipos: [],
  filings: [],
  events: [],
  quotes: [],
});
export function createDeskClient(origin: string, fetcher = fetch) {
  return {
    async snapshot(): Promise<Desk> {
      const r = await fetcher(new URL("/api/v1/desk", origin), {
        headers: { Accept: "application/json" },
        credentials: "omit",
      });
      if (!r.ok && r.status !== 503)
        throw new Error("Desk service unavailable");
      const data = (await r.json()) as Desk;
      if (
        !["available", "unavailable", "unconfigured"].includes(data.state) ||
        ![data.news, data.ipos, data.filings, data.events, data.quotes].every(
          Array.isArray,
        )
      )
        throw new Error("Invalid desk response");
      return data;
    },
  };
}
export const calculatorNames = {
  sip: "SIP returns",
  stepup: "Step-up SIP",
  lumpsum: "Lump sum investment",
  cagr: "CAGR",
  compound: "Compound interest",
  inflation: "Inflation",
  emi: "EMI",
  ipo: "IPO minimum investment",
  brokerage: "Brokerage and charges",
  goal: "Investment goal planning",
};
export type CalculatorKind = keyof typeof calculatorNames;
export type Calculation = {
  value: number;
  label: string;
  invested: number;
  points: { year: number; value: number }[];
};
export function calculate(
  kind: CalculatorKind,
  p: Record<string, number>,
): Calculation {
  const {
    amount = 0,
    rate = 0,
    years = 1,
    target = 0,
    step = 0,
    frequency = 12,
    shares = 1,
    lots = 1,
    charges = 0,
  } = p;
  if (Object.values(p).some((v) => !Number.isFinite(v) || v < 0))
    throw new Error("Enter finite, non-negative values.");
  if (!Number.isInteger(years) || years < 1 || years > 50)
    throw new Error("Duration must be a whole number between 1 and 50 years.");
  if (
    rate > 100 ||
    step > 100 ||
    charges > 100 ||
    amount > 1e10 ||
    target > 1e12 ||
    shares > 1e7
  )
    throw new Error("An input exceeds the supported range.");
  const months = years * 12,
    r = rate / 1200,
    points: Calculation["points"] = [];
  let value = amount,
    invested = amount,
    label = "Estimated future value";
  if (kind === "ipo") {
    if (
      amount <= 0 ||
      shares < 1 ||
      lots < 1 ||
      lots > 100000 ||
      !Number.isInteger(lots) ||
      !Number.isInteger(shares) ||
      Math.abs(amount * 100 - Math.round(amount * 100)) > 0.000001
    )
      throw new Error(
        "Enter a positive price with up to two decimals and a whole number of shares.",
      );
    const totalPaise = Math.round(amount * 100) * shares * lots;
    if (!Number.isSafeInteger(totalPaise))
      throw new Error(
        "The lot cost exceeds the supported precision. Reduce the inputs.",
      );
    value = totalPaise / 100;
    label = lots === 1 ? "Cost of one lot" : "Application amount";
  } else if (kind === "brokerage") {
    value = (amount * charges) / 100 + target;
    label = "Estimated transaction charges";
  } else if (kind === "cagr") {
    if (amount <= 0 || target <= 0)
      throw new Error("Starting and ending amounts must be positive.");
    value = (Math.pow(target / amount, 1 / years) - 1) * 100;
    label = "Annualized growth rate";
  } else if (kind === "goal") {
    const factor = r === 0 ? months : (Math.pow(1 + r, months) - 1) / r;
    value = target / factor;
    label = "Monthly investment required";
  } else if (kind === "emi") {
    value =
      r === 0 ? amount / months : (amount * r) / (1 - Math.pow(1 + r, -months));
    label = "Monthly EMI";
    invested = value * months - amount;
    let balance = amount;
    for (let m = 1; m <= months; m++) {
      balance = Math.max(0, balance * (1 + r) - value);
      if (m % 12 === 0) points.push({ year: m / 12, value: balance });
    }
  } else if (kind === "sip" || kind === "stepup") {
    value = 0;
    invested = 0;
    for (let m = 0; m < months; m++) {
      const contribution =
        amount *
        Math.pow(1 + (kind === "stepup" ? step : 0) / 100, Math.floor(m / 12));
      value = value * (1 + r) + contribution;
      invested += contribution;
      if ((m + 1) % 12 === 0) points.push({ year: (m + 1) / 12, value });
    }
  } else {
    const periods = kind === "compound" ? frequency : 1;
    if (![1, 2, 4, 12].includes(periods))
      throw new Error("Choose a supported compounding frequency.");
    for (let y = 1; y <= years; y++) {
      value = amount * Math.pow(1 + rate / (100 * periods), y * periods);
      points.push({ year: y, value });
    }
    if (kind === "inflation") label = "Future cost at assumed inflation";
  }
  if (!Number.isFinite(value) || Math.abs(value) > 1e18)
    throw new Error("Result is too large. Reduce the inputs.");
  return { value, label, invested, points };
}
