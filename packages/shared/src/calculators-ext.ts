/**
 * Extended Financial, Trading, Valuation Lab, Fixed-Income & Personal Finance Calculators
 * Pure, deterministic client-side financial mathematics.
 */

export type ExtCategory =
  | "investment"
  | "trading"
  | "valuation"
  | "fixed-income"
  | "personal";

export type ExtFieldSpec = {
  key: string;
  label: string;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  slider?: boolean;
};

export type ExtCalcOutput = {
  primaryLabel: string;
  primaryValue: number;
  unit: "INR" | "PCT" | "RATIO" | "YEARS";
  metrics: { label: string; value: string }[];
  series?: { label: string; value: number }[];
  formula: string;
  explanation: string;
  assumptions: string;
  limitations: string;
};

export type ExtCalculatorId =
  // Investment
  | "swp"
  | "xirr"
  | "real-return"
  | "dividend-yield"
  | "stock-average"
  // Trading
  | "trade-pnl"
  | "risk-reward"
  | "position-sizing"
  | "break-even"
  | "transaction-charges"
  | "options-payoff"
  | "futures-margin"
  // Valuation Lab
  | "dcf"
  | "graham-number"
  | "pe-valuation"
  | "pb-valuation"
  | "enterprise-value"
  | "ev-ebitda"
  | "peg-ratio"
  | "roe"
  | "roce"
  | "margin-of-safety"
  | "ddm"
  | "wacc"
  | "capm"
  // Fixed income
  | "bond-price"
  | "current-yield"
  | "ytm"
  | "duration"
  | "modified-duration"
  | "accrued-interest"
  // Personal finance
  | "fd"
  | "rd"
  | "financial-independence";

export type ExtCalculatorMeta = {
  id: ExtCalculatorId;
  name: string;
  category: ExtCategory;
  fields: ExtFieldSpec[];
};

export const EXT_CATEGORIES: { id: ExtCategory; label: string }[] = [
  { id: "investment", label: "Investment" },
  { id: "trading", label: "Trading" },
  { id: "valuation", label: "Valuation Lab" },
  { id: "fixed-income", label: "Fixed Income" },
  { id: "personal", label: "Personal Finance" },
];

export const EXT_CALCULATORS: ExtCalculatorMeta[] = [
  // Investment
  {
    id: "swp",
    name: "SWP (Systematic Withdrawal)",
    category: "investment",
    fields: [
      { key: "corpus", label: "Starting corpus (₹)", defaultValue: 2000000, min: 1000, max: 1e9, step: 10000, slider: true },
      { key: "withdrawal", label: "Monthly withdrawal (₹)", defaultValue: 15000, min: 100, max: 1e7, step: 500, slider: true },
      { key: "rate", label: "Assumed annual return (%)", defaultValue: 8, min: 0, max: 35, step: 0.25, slider: true },
      { key: "years", label: "Withdrawal horizon (years)", defaultValue: 10, min: 1, max: 40, step: 1, slider: true },
    ],
  },
  {
    id: "xirr",
    name: "XIRR (Cash Flow Return)",
    category: "investment",
    fields: [
      { key: "cf0", label: "Initial investment Day 0 (₹)", defaultValue: 100000, min: 1, max: 1e9, step: 1000 },
      { key: "cf1", label: "Addition at Month 6 (₹)", defaultValue: 50000, min: 0, max: 1e9, step: 1000 },
      { key: "cf2", label: "Addition at Month 12 (₹)", defaultValue: 50000, min: 0, max: 1e9, step: 1000 },
      { key: "finalVal", label: "Ending value at Month 24 (₹)", defaultValue: 245000, min: 0, max: 1e10, step: 1000 },
    ],
  },
  {
    id: "real-return",
    name: "Inflation-Adjusted Real Return",
    category: "investment",
    fields: [
      { key: "nominal", label: "Nominal annual return (%)", defaultValue: 12, min: -50, max: 100, step: 0.25, slider: true },
      { key: "inflation", label: "Annual inflation (%)", defaultValue: 6, min: 0, max: 40, step: 0.25, slider: true },
      { key: "principal", label: "Invested amount (₹)", defaultValue: 500000, min: 100, max: 1e9, step: 10000 },
      { key: "years", label: "Horizon (years)", defaultValue: 10, min: 1, max: 50, step: 1, slider: true },
    ],
  },
  {
    id: "dividend-yield",
    name: "Dividend Yield",
    category: "investment",
    fields: [
      { key: "dividendPerShare", label: "Annual dividend per share (₹)", defaultValue: 18, min: 0, max: 100000, step: 0.5 },
      { key: "sharePrice", label: "Current share price (₹)", defaultValue: 600, min: 0.01, max: 1000000, step: 1 },
      { key: "shares", label: "Shares held", defaultValue: 250, min: 1, max: 1e7, step: 1 },
    ],
  },
  {
    id: "stock-average",
    name: "Stock Average Purchase Price",
    category: "investment",
    fields: [
      { key: "qty1", label: "First buy quantity", defaultValue: 100, min: 1, max: 1e7, step: 1 },
      { key: "price1", label: "First buy price (₹)", defaultValue: 450, min: 0.01, max: 1e6, step: 0.5 },
      { key: "qty2", label: "Second buy quantity", defaultValue: 150, min: 0, max: 1e7, step: 1 },
      { key: "price2", label: "Second buy price (₹)", defaultValue: 380, min: 0, max: 1e6, step: 0.5 },
    ],
  },

  // Trading
  {
    id: "trade-pnl",
    name: "Profit & Loss",
    category: "trading",
    fields: [
      { key: "entry", label: "Entry price (₹)", defaultValue: 500, min: 0.01, max: 1e6, step: 0.5 },
      { key: "exit", label: "Exit price (₹)", defaultValue: 545, min: 0, max: 1e6, step: 0.5 },
      { key: "qty", label: "Quantity", defaultValue: 100, min: 1, max: 1e7, step: 1 },
      { key: "charges", label: "Total charges & taxes (₹)", defaultValue: 110, min: 0, max: 1e6, step: 5 },
    ],
  },
  {
    id: "risk-reward",
    name: "Risk-to-Reward Ratio",
    category: "trading",
    fields: [
      { key: "entry", label: "Entry price (₹)", defaultValue: 400, min: 0.01, max: 1e6, step: 0.5 },
      { key: "stopLoss", label: "Stop-loss price (₹)", defaultValue: 380, min: 0, max: 1e6, step: 0.5 },
      { key: "target", label: "Target price (₹)", defaultValue: 460, min: 0, max: 1e6, step: 0.5 },
    ],
  },
  {
    id: "position-sizing",
    name: "Position Sizing",
    category: "trading",
    fields: [
      { key: "capital", label: "Account capital (₹)", defaultValue: 500000, min: 1000, max: 1e9, step: 5000, slider: true },
      { key: "riskPct", label: "Max risk per trade (%)", defaultValue: 1, min: 0.1, max: 25, step: 0.1, slider: true },
      { key: "entry", label: "Entry price (₹)", defaultValue: 500, min: 0.01, max: 1e6, step: 0.5 },
      { key: "stopLoss", label: "Stop-loss price (₹)", defaultValue: 475, min: 0, max: 1e6, step: 0.5 },
    ],
  },
  {
    id: "break-even",
    name: "Break-Even Price",
    category: "trading",
    fields: [
      { key: "buyPrice", label: "Buy price (₹)", defaultValue: 1000, min: 0.01, max: 1e6, step: 1 },
      { key: "qty", label: "Quantity", defaultValue: 50, min: 1, max: 1e7, step: 1 },
      { key: "roundTripCharges", label: "Estimated round-trip charges (₹)", defaultValue: 145, min: 0, max: 1e6, step: 5 },
    ],
  },
  {
    id: "transaction-charges",
    name: "Equity Delivery / Intraday Charges",
    category: "trading",
    fields: [
      { key: "buyValue", label: "Buy turnover (₹)", defaultValue: 100000, min: 1, max: 1e9, step: 1000 },
      { key: "sellValue", label: "Sell turnover (₹)", defaultValue: 105000, min: 0, max: 1e9, step: 1000 },
      { key: "brokeragePerOrder", label: "Brokerage per executed order (₹)", defaultValue: 20, min: 0, max: 10000, step: 5 },
      { key: "sttPct", label: "STT rate (% on side/turnover)", defaultValue: 0.1, min: 0, max: 2, step: 0.005 },
      { key: "exchangeStampGstPct", label: "Exchange, SEBI, Stamp & GST (%)", defaultValue: 0.03, min: 0, max: 2, step: 0.005 },
    ],
  },
  {
    id: "options-payoff",
    name: "Options Payoff at Expiry (Long Call)",
    category: "trading",
    fields: [
      { key: "strike", label: "Strike price", defaultValue: 24500, min: 1, max: 1e6, step: 50 },
      { key: "premium", label: "Premium paid per unit (₹)", defaultValue: 140, min: 0, max: 1e5, step: 5 },
      { key: "lotSize", label: "Contract lot size", defaultValue: 75, min: 1, max: 1e5, step: 1 },
      { key: "spotExpiry", label: "Assumed spot at expiry", defaultValue: 24850, min: 0, max: 1e6, step: 50, slider: true },
    ],
  },
  {
    id: "futures-margin",
    name: "Futures Exposure & Margin Estimate",
    category: "trading",
    fields: [
      { key: "futuresPrice", label: "Futures price (₹)", defaultValue: 24750, min: 1, max: 1e6, step: 10 },
      { key: "lotSize", label: "Lot size", defaultValue: 75, min: 1, max: 1e5, step: 1 },
      { key: "lots", label: "Number of lots", defaultValue: 1, min: 1, max: 1000, step: 1 },
      { key: "marginPct", label: "Assumed SPAN + exposure margin (%)", defaultValue: 14, min: 1, max: 100, step: 0.5, slider: true },
    ],
  },

  // Valuation Lab
  {
    id: "dcf",
    name: "Discounted Cash Flow (DCF)",
    category: "valuation",
    fields: [
      { key: "fcf", label: "Current Free Cash Flow (₹ Cr)", defaultValue: 500, min: 0, max: 1e7, step: 10 },
      { key: "growth", label: "5-Yr FCF growth rate (%)", defaultValue: 12, min: -20, max: 50, step: 0.5, slider: true },
      { key: "wacc", label: "Discount rate / WACC (%)", defaultValue: 11, min: 1, max: 35, step: 0.25, slider: true },
      { key: "terminalGrowth", label: "Terminal growth rate (%)", defaultValue: 4, min: 0, max: 10, step: 0.25, slider: true },
      { key: "sharesCr", label: "Diluted shares (Cr)", defaultValue: 10, min: 0.01, max: 1e6, step: 0.5 },
    ],
  },
  {
    id: "graham-number",
    name: "Graham Number",
    category: "valuation",
    fields: [
      { key: "eps", label: "Earnings Per Share (₹)", defaultValue: 32, min: 0, max: 1e5, step: 0.5 },
      { key: "bvps", label: "Book Value Per Share (₹)", defaultValue: 210, min: 0, max: 1e6, step: 1 },
      { key: "marketPrice", label: "Current market price (₹)", defaultValue: 350, min: 0.01, max: 1e6, step: 1 },
    ],
  },
  {
    id: "pe-valuation",
    name: "P/E Valuation",
    category: "valuation",
    fields: [
      { key: "eps", label: "Trailing / Forward EPS (₹)", defaultValue: 42, min: 0.01, max: 1e5, step: 0.5 },
      { key: "targetPe", label: "Assumed fair P/E multiple (×)", defaultValue: 22, min: 1, max: 200, step: 0.5, slider: true },
      { key: "marketPrice", label: "Current share price (₹)", defaultValue: 840, min: 0.01, max: 1e6, step: 1 },
    ],
  },
  {
    id: "pb-valuation",
    name: "P/B Valuation",
    category: "valuation",
    fields: [
      { key: "bvps", label: "Book Value Per Share (₹)", defaultValue: 185, min: 0.01, max: 1e6, step: 1 },
      { key: "targetPb", label: "Assumed fair P/B multiple (×)", defaultValue: 2.5, min: 0.1, max: 50, step: 0.1, slider: true },
      { key: "marketPrice", label: "Current share price (₹)", defaultValue: 410, min: 0.01, max: 1e6, step: 1 },
    ],
  },
  {
    id: "enterprise-value",
    name: "Enterprise Value (EV)",
    category: "valuation",
    fields: [
      { key: "marketCap", label: "Market Capitalisation (₹ Cr)", defaultValue: 12000, min: 0, max: 1e8, step: 100 },
      { key: "totalDebt", label: "Total Debt (₹ Cr)", defaultValue: 1800, min: 0, max: 1e8, step: 50 },
      { key: "cash", label: "Cash & equivalents (₹ Cr)", defaultValue: 950, min: 0, max: 1e8, step: 50 },
    ],
  },
  {
    id: "ev-ebitda",
    name: "EV / EBITDA Multiple",
    category: "valuation",
    fields: [
      { key: "ev", label: "Enterprise Value (₹ Cr)", defaultValue: 12850, min: 0, max: 1e8, step: 100 },
      { key: "ebitda", label: "Annual EBITDA (₹ Cr)", defaultValue: 1050, min: 0.01, max: 1e7, step: 25 },
    ],
  },
  {
    id: "peg-ratio",
    name: "PEG Ratio",
    category: "valuation",
    fields: [
      { key: "pe", label: "P/E Ratio (×)", defaultValue: 24, min: 0, max: 500, step: 0.5 },
      { key: "epsGrowth", label: "Expected EPS growth (%)", defaultValue: 18, min: 0.1, max: 200, step: 0.5, slider: true },
    ],
  },
  {
    id: "roe",
    name: "Return on Equity (ROE)",
    category: "valuation",
    fields: [
      { key: "netProfit", label: "Net Profit / PAT (₹ Cr)", defaultValue: 640, min: -1e7, max: 1e7, step: 10 },
      { key: "equity", label: "Shareholders' Equity (₹ Cr)", defaultValue: 3200, min: 0.01, max: 1e8, step: 50 },
    ],
  },
  {
    id: "roce",
    name: "Return on Capital Employed (ROCE)",
    category: "valuation",
    fields: [
      { key: "ebit", label: "Operating Profit / EBIT (₹ Cr)", defaultValue: 920, min: -1e7, max: 1e7, step: 10 },
      { key: "capitalEmployed", label: "Capital Employed (₹ Cr)", defaultValue: 4100, min: 0.01, max: 1e8, step: 50 },
    ],
  },
  {
    id: "margin-of-safety",
    name: "Margin of Safety",
    category: "valuation",
    fields: [
      { key: "intrinsic", label: "Estimated intrinsic value (₹)", defaultValue: 650, min: 0.01, max: 1e6, step: 5 },
      { key: "marketPrice", label: "Current market price (₹)", defaultValue: 480, min: 0, max: 1e6, step: 5 },
    ],
  },
  {
    id: "ddm",
    name: "Dividend Discount Model (Gordon)",
    category: "valuation",
    fields: [
      { key: "d0", label: "Current annual dividend D₀ (₹)", defaultValue: 14, min: 0, max: 1e5, step: 0.5 },
      { key: "growth", label: "Dividend growth rate g (%)", defaultValue: 6, min: 0, max: 25, step: 0.25, slider: true },
      { key: "costOfEquity", label: "Cost of equity r (%)", defaultValue: 12, min: 0.5, max: 35, step: 0.25, slider: true },
    ],
  },
  {
    id: "wacc",
    name: "WACC (Cost of Capital)",
    category: "valuation",
    fields: [
      { key: "equity", label: "Market value of equity (₹ Cr)", defaultValue: 8000, min: 0, max: 1e8, step: 100 },
      { key: "debt", label: "Total debt (₹ Cr)", defaultValue: 2000, min: 0, max: 1e8, step: 100 },
      { key: "ke", label: "Cost of equity (%)", defaultValue: 13, min: 0, max: 40, step: 0.25 },
      { key: "kd", label: "Pre-tax cost of debt (%)", defaultValue: 8.5, min: 0, max: 30, step: 0.25 },
      { key: "tax", label: "Effective corporate tax rate (%)", defaultValue: 25.17, min: 0, max: 60, step: 0.5 },
    ],
  },
  {
    id: "capm",
    name: "CAPM Expected Equity Return",
    category: "valuation",
    fields: [
      { key: "rf", label: "Risk-free rate / 10Y G-Sec (%)", defaultValue: 6.85, min: 0, max: 25, step: 0.05 },
      { key: "beta", label: "Stock beta (β)", defaultValue: 1.15, min: -2, max: 5, step: 0.05, slider: true },
      { key: "rm", label: "Expected market return (%)", defaultValue: 12.5, min: 0, max: 35, step: 0.25 },
    ],
  },

  // Fixed Income
  {
    id: "bond-price",
    name: "Bond Fair Price",
    category: "fixed-income",
    fields: [
      { key: "face", label: "Face value (₹)", defaultValue: 1000, min: 1, max: 1e7, step: 100 },
      { key: "couponRate", label: "Annual coupon rate (%)", defaultValue: 7.5, min: 0, max: 30, step: 0.1 },
      { key: "ytm", label: "Yield to maturity / discount (%)", defaultValue: 8.2, min: 0, max: 30, step: 0.1, slider: true },
      { key: "years", label: "Years to maturity", defaultValue: 7, min: 1, max: 50, step: 1, slider: true },
      { key: "freq", label: "Coupons per year (1 or 2)", defaultValue: 2, min: 1, max: 2, step: 1 },
    ],
  },
  {
    id: "current-yield",
    name: "Current Yield",
    category: "fixed-income",
    fields: [
      { key: "face", label: "Face value (₹)", defaultValue: 1000, min: 1, max: 1e7, step: 100 },
      { key: "couponRate", label: "Coupon rate (%)", defaultValue: 7.5, min: 0, max: 30, step: 0.1 },
      { key: "marketPrice", label: "Clean market price (₹)", defaultValue: 960, min: 0.01, max: 1e7, step: 1 },
    ],
  },
  {
    id: "ytm",
    name: "Yield to Maturity (YTM)",
    category: "fixed-income",
    fields: [
      { key: "face", label: "Face value (₹)", defaultValue: 1000, min: 1, max: 1e7, step: 100 },
      { key: "couponRate", label: "Annual coupon rate (%)", defaultValue: 7.5, min: 0, max: 30, step: 0.1 },
      { key: "price", label: "Current market price (₹)", defaultValue: 950, min: 1, max: 1e7, step: 5 },
      { key: "years", label: "Years to maturity", defaultValue: 5, min: 1, max: 50, step: 1, slider: true },
      { key: "freq", label: "Coupons per year (1 or 2)", defaultValue: 2, min: 1, max: 2, step: 1 },
    ],
  },
  {
    id: "duration",
    name: "Macaulay Duration",
    category: "fixed-income",
    fields: [
      { key: "face", label: "Face value (₹)", defaultValue: 1000, min: 1, max: 1e7, step: 100 },
      { key: "couponRate", label: "Annual coupon rate (%)", defaultValue: 7.5, min: 0, max: 30, step: 0.1 },
      { key: "ytm", label: "Annual YTM (%)", defaultValue: 7.8, min: 0, max: 30, step: 0.1 },
      { key: "years", label: "Years to maturity", defaultValue: 8, min: 1, max: 50, step: 1, slider: true },
      { key: "freq", label: "Coupons per year (1 or 2)", defaultValue: 2, min: 1, max: 2, step: 1 },
    ],
  },
  {
    id: "modified-duration",
    name: "Modified Duration & Yield Shock",
    category: "fixed-income",
    fields: [
      { key: "macaulay", label: "Macaulay duration (years)", defaultValue: 6.2, min: 0, max: 50, step: 0.1 },
      { key: "ytm", label: "Annual YTM (%)", defaultValue: 7.5, min: 0, max: 30, step: 0.1 },
      { key: "freq", label: "Compounding periods per year", defaultValue: 2, min: 1, max: 4, step: 1 },
      { key: "bpsShock", label: "Yield shock (bps, +/-)", defaultValue: 50, min: -500, max: 500, step: 25, slider: true },
    ],
  },
  {
    id: "accrued-interest",
    name: "Bond Accrued Interest",
    category: "fixed-income",
    fields: [
      { key: "face", label: "Face value (₹)", defaultValue: 1000, min: 1, max: 1e7, step: 100 },
      { key: "couponRate", label: "Annual coupon rate (%)", defaultValue: 8, min: 0, max: 30, step: 0.1 },
      { key: "daysElapsed", label: "Days since last coupon", defaultValue: 64, min: 0, max: 365, step: 1 },
      { key: "daysInPeriod", label: "Days in coupon period", defaultValue: 182, min: 1, max: 366, step: 1 },
      { key: "freq", label: "Coupons per year (1 or 2)", defaultValue: 2, min: 1, max: 2, step: 1 },
    ],
  },

  // Personal Finance
  {
    id: "fd",
    name: "Fixed Deposit (FD)",
    category: "personal",
    fields: [
      { key: "principal", label: "Deposit amount (₹)", defaultValue: 100000, min: 500, max: 1e9, step: 5000, slider: true },
      { key: "rate", label: "Annual interest rate (%)", defaultValue: 7.25, min: 0, max: 20, step: 0.1, slider: true },
      { key: "years", label: "Tenure (years)", defaultValue: 3, min: 0.25, max: 25, step: 0.25, slider: true },
      { key: "freq", label: "Compounding / yr (4=Quarterly)", defaultValue: 4, min: 1, max: 12, step: 1 },
    ],
  },
  {
    id: "rd",
    name: "Recurring Deposit (RD)",
    category: "personal",
    fields: [
      { key: "monthly", label: "Monthly deposit (₹)", defaultValue: 5000, min: 100, max: 1e7, step: 500, slider: true },
      { key: "rate", label: "Annual interest rate (%)", defaultValue: 7, min: 0, max: 20, step: 0.1, slider: true },
      { key: "months", label: "Tenure (months)", defaultValue: 36, min: 3, max: 240, step: 3, slider: true },
    ],
  },
  {
    id: "financial-independence",
    name: "Financial Independence (FIRE)",
    category: "personal",
    fields: [
      { key: "annualExpense", label: "Current annual expenses (₹)", defaultValue: 900000, min: 10000, max: 1e8, step: 25000, slider: true },
      { key: "swr", label: "Safe withdrawal rate (%)", defaultValue: 3.5, min: 1, max: 10, step: 0.25, slider: true },
      { key: "currentCorpus", label: "Current invested corpus (₹)", defaultValue: 2500000, min: 0, max: 1e9, step: 100000 },
      { key: "annualSavings", label: "Annual savings added (₹)", defaultValue: 600000, min: 0, max: 1e8, step: 25000 },
      { key: "realReturn", label: "Real annual return above inflation (%)", defaultValue: 5, min: 0, max: 20, step: 0.5 },
    ],
  },
];

const fmtInr = (v: number) =>
  "₹" + v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function bondPriceValue(
  face: number,
  couponRate: number,
  ytmPct: number,
  years: number,
  freq: number,
) {
  const n = Math.round(years * freq);
  const c = (face * (couponRate / 100)) / freq;
  const r = ytmPct / 100 / freq;
  let pv = 0;
  for (let t = 1; t <= n; t++) {
    pv += c / Math.pow(1 + r, t);
  }
  pv += face / Math.pow(1 + r, n);
  return pv;
}

export function calculateExtended(
  id: ExtCalculatorId,
  p: Record<string, number>,
): ExtCalcOutput {
  for (const [k, v] of Object.entries(p)) {
    if (!Number.isFinite(v)) throw new Error(`Invalid number for ${k}.`);
  }

  switch (id) {
    case "swp": {
      const { corpus, withdrawal, rate, years } = p;
      if (corpus < 0 || withdrawal < 0 || rate < 0 || years < 1 || years > 50)
        throw new Error("Enter non-negative values and duration between 1 and 50 years.");
      const r = rate / 1200;
      let bal = corpus;
      let totalWithdrawn = 0;
      const series: { label: string; value: number }[] = [];
      for (let m = 1; m <= Math.round(years * 12); m++) {
        bal = bal * (1 + r);
        const actual = Math.min(bal, withdrawal);
        bal = Math.max(0, bal - actual);
        totalWithdrawn += actual;
        if (m % 12 === 0) series.push({ label: `Y${m / 12}`, value: bal });
      }
      return {
        primaryLabel: "Remaining corpus after SWP",
        primaryValue: bal,
        unit: "INR",
        metrics: [
          { label: "Total withdrawn", value: fmtInr(totalWithdrawn) },
          { label: "Starting corpus", value: fmtInr(corpus) },
        ],
        series,
        formula: "Month Balance = (Prior Balance × (1 + r/12)) − Withdrawal",
        explanation: "Simulates monthly compounding followed by fixed withdrawals until end of tenure or corpus depletion.",
        assumptions: "Constant monthly return; withdrawals do not escalate with inflation.",
        limitations: "Sequence-of-returns risk in real markets can deplete a corpus faster than a flat average return.",
      };
    }

    case "xirr": {
      const { cf0, cf1, cf2, finalVal } = p;
      if (cf0 <= 0 || cf1 < 0 || cf2 < 0 || finalVal < 0)
        throw new Error("Initial investment must be positive and cash flows non-negative.");
      const flows = [
        { amount: -cf0, years: 0 },
        { amount: -cf1, years: 0.5 },
        { amount: -cf2, years: 1 },
        { amount: finalVal, years: 2 },
      ];
      const npv = (rate: number) =>
        flows.reduce((s, f) => s + f.amount / Math.pow(1 + rate, f.years), 0);
      let lo = -0.99;
      let hi = 10;
      for (let i = 0; i < 80; i++) {
        const mid = (lo + hi) / 2;
        if (npv(mid) > 0) lo = mid;
        else hi = mid;
      }
      const xirrPct = ((lo + hi) / 2) * 100;
      const totalIn = cf0 + cf1 + cf2;
      return {
        primaryLabel: "Estimated XIRR (Annualised)",
        primaryValue: xirrPct,
        unit: "PCT",
        metrics: [
          { label: "Total invested", value: fmtInr(totalIn) },
          { label: "Net gain / loss", value: fmtInr(finalVal - totalIn) },
        ],
        formula: "Σ [CFᵢ ÷ (1 + XIRR)^(tᵢ)] = 0",
        explanation: "Solves the discount rate that sets the net present value of dated cash flows to zero.",
        assumptions: "Cash flows placed at Day 0, Month 6, Month 12, and redemption at Month 24.",
        limitations: "Multiple sign changes in arbitrary cash-flow streams can produce multiple mathematical IRRs.",
      };
    }

    case "real-return": {
      const { nominal, inflation, principal, years } = p;
      if (inflation <= -100 || principal < 0 || years < 1 || years > 50)
        throw new Error("Check inflation, principal, and duration inputs.");
      const realRate = ((1 + nominal / 100) / (1 + inflation / 100) - 1) * 100;
      const realValue = principal * Math.pow(1 + realRate / 100, years);
      const nomValue = principal * Math.pow(1 + nominal / 100, years);
      return {
        primaryLabel: "Real annual return",
        primaryValue: realRate,
        unit: "PCT",
        metrics: [
          { label: "Purchasing power (today's ₹)", value: fmtInr(realValue) },
          { label: "Nominal future value", value: fmtInr(nomValue) },
        ],
        formula: "Real Return = ((1 + Nominal) ÷ (1 + Inflation)) − 1",
        explanation: "Adjusts nominal investment growth using the Fisher equation to reflect actual purchasing power.",
        assumptions: "Constant annual nominal return and constant CPI inflation over the horizon.",
        limitations: "Pre-tax figure; capital gains taxes further reduce realised purchasing power.",
      };
    }

    case "dividend-yield": {
      const { dividendPerShare, sharePrice, shares } = p;
      if (dividendPerShare < 0 || sharePrice <= 0 || shares < 1)
        throw new Error("Share price and share count must be positive.");
      const yieldPct = (dividendPerShare / sharePrice) * 100;
      return {
        primaryLabel: "Annual Dividend Yield",
        primaryValue: yieldPct,
        unit: "PCT",
        metrics: [
          { label: "Annual dividend cash flow", value: fmtInr(dividendPerShare * shares) },
          { label: "Position value", value: fmtInr(sharePrice * shares) },
        ],
        formula: "Dividend Yield = (Annual Dividend per Share ÷ Share Price) × 100",
        explanation: "Measures annual cash dividend income relative to the current share price.",
        assumptions: "Uses trailing or declared annual dividend per share.",
        limitations: "Dividends are discretionary and not guaranteed; one-time special dividends distort trailing yield.",
      };
    }

    case "stock-average": {
      const { qty1, price1, qty2, price2 } = p;
      if (qty1 < 1 || price1 < 0 || qty2 < 0 || price2 < 0)
        throw new Error("Enter valid positive quantities and non-negative prices.");
      const totalQty = qty1 + qty2;
      const totalCost = qty1 * price1 + qty2 * price2;
      const avg = totalCost / totalQty;
      return {
        primaryLabel: "Weighted Average Cost per Share",
        primaryValue: avg,
        unit: "INR",
        metrics: [
          { label: "Total shares", value: totalQty.toLocaleString("en-IN") },
          { label: "Total invested", value: fmtInr(totalCost) },
        ],
        formula: "Average Price = (Q₁×P₁ + Q₂×P₂) ÷ (Q₁ + Q₂)",
        explanation: "Computes weighted average acquisition price across multiple purchase tranches.",
        assumptions: "Excludes brokerage, STT, stamp duty, and exchange charges.",
        limitations: "Tax computation in India follows FIFO (First-In, First-Out) per demat account, not weighted average.",
      };
    }

    case "trade-pnl": {
      const { entry, exit, qty, charges } = p;
      if (entry <= 0 || exit < 0 || qty < 1 || charges < 0)
        throw new Error("Enter positive entry price and quantity.");
      const gross = (exit - entry) * qty;
      const net = gross - charges;
      const roi = (net / (entry * qty)) * 100;
      return {
        primaryLabel: "Net Profit / Loss",
        primaryValue: net,
        unit: "INR",
        metrics: [
          { label: "Gross P&L", value: fmtInr(gross) },
          { label: "Net ROI on capital", value: `${roi.toFixed(2)}%` },
        ],
        formula: "Net P&L = ((Exit − Entry) × Quantity) − Total Charges",
        explanation: "Calculates net realised trading outcome after user-entered brokerage and statutory taxes.",
        assumptions: "Long position P&L with user-supplied total round-trip charges.",
        limitations: "Excludes income tax on short-term capital gains or speculative business income.",
      };
    }

    case "risk-reward": {
      const { entry, stopLoss, target } = p;
      const risk = Math.abs(entry - stopLoss);
      const reward = Math.abs(target - entry);
      if (risk <= 0) throw new Error("Stop-loss must differ from entry price.");
      const ratio = reward / risk;
      const minWinRate = (1 / (1 + ratio)) * 100;
      return {
        primaryLabel: "Reward-to-Risk Ratio",
        primaryValue: ratio,
        unit: "RATIO",
        metrics: [
          { label: "Risk per share", value: fmtInr(risk) },
          { label: "Reward per share", value: fmtInr(reward) },
          { label: "Break-even win rate", value: `${minWinRate.toFixed(1)}%` },
        ],
        formula: "R:R = |Target − Entry| ÷ |Entry − Stop Loss|",
        explanation: "Compares potential target gain against stop-loss risk and computes the minimum win rate required to break even before costs.",
        assumptions: "Assumes exact execution at stop-loss and target without slippage.",
        limitations: "Overnight gaps can cause actual stop fills below the planned stop price.",
      };
    }

    case "position-sizing": {
      const { capital, riskPct, entry, stopLoss } = p;
      const riskPerShare = Math.abs(entry - stopLoss);
      if (capital <= 0 || riskPct <= 0 || riskPerShare <= 0)
        throw new Error("Capital, risk %, and risk per share must be positive.");
      const maxRiskRs = capital * (riskPct / 100);
      const qty = Math.floor(maxRiskRs / riskPerShare);
      return {
        primaryLabel: "Recommended Max Quantity",
        primaryValue: qty,
        unit: "RATIO",
        metrics: [
          { label: "Max capital at risk", value: fmtInr(maxRiskRs) },
          { label: "Total position exposure", value: fmtInr(qty * entry) },
        ],
        formula: "Quantity = ⌊(Capital × Risk%) ÷ |Entry − Stop Loss|⌋",
        explanation: "Sizes position quantity so a stop-loss exit keeps capital drawdown within your risk budget.",
        assumptions: "Zero slippage at stop-loss; excludes transaction charges.",
        limitations: "Does not verify broker leverage or margin limits.",
      };
    }

    case "break-even": {
      const { buyPrice, qty, roundTripCharges } = p;
      if (buyPrice <= 0 || qty < 1 || roundTripCharges < 0)
        throw new Error("Enter positive buy price and quantity.");
      const be = buyPrice + roundTripCharges / qty;
      const pctMove = ((be - buyPrice) / buyPrice) * 100;
      return {
        primaryLabel: "Break-Even Sell Price",
        primaryValue: be,
        unit: "INR",
        metrics: [
          { label: "Cost per share overhead", value: fmtInr(roundTripCharges / qty) },
          { label: "Required move (%)", value: `${pctMove.toFixed(3)}%` },
        ],
        formula: "Break-Even = Buy Price + (Round-Trip Charges ÷ Quantity)",
        explanation: "Finds the minimum exit price needed to recover purchase cost plus brokerage and taxes.",
        assumptions: "Charges entered cover both buy and sell legs.",
        limitations: "Actual STT/GST scales slightly with exit turnover.",
      };
    }

    case "transaction-charges": {
      const { buyValue, sellValue, brokeragePerOrder, sttPct, exchangeStampGstPct } = p;
      if (buyValue < 0 || sellValue < 0 || brokeragePerOrder < 0)
        throw new Error("Values must be non-negative.");
      const turnover = buyValue + sellValue;
      const brokerage = (buyValue > 0 ? brokeragePerOrder : 0) + (sellValue > 0 ? brokeragePerOrder : 0);
      const stt = (turnover * sttPct) / 100;
      const other = (turnover * exchangeStampGstPct) / 100;
      const total = brokerage + stt + other;
      return {
        primaryLabel: "Estimated Total Charges",
        primaryValue: total,
        unit: "INR",
        metrics: [
          { label: "Brokerage", value: fmtInr(brokerage) },
          { label: "STT", value: fmtInr(stt) },
          { label: "Exchange/Stamp/GST", value: fmtInr(other) },
        ],
        formula: "Total = Brokerage + (Turnover × STT%) + (Turnover × Statutory%)",
        explanation: "Breaks down brokerage, STT, and statutory levies using user-editable percentage rates.",
        assumptions: "User-supplied rate assumptions (rates in India vary across delivery, intraday, and F&O; check current SEBI/NSE circulars as of Dec 2026).",
        limitations: "DP charges on delivery sell (CDSL/NSDL) and IPFT vary by broker/segment.",
      };
    }

    case "options-payoff": {
      const { strike, premium, lotSize, spotExpiry } = p;
      if (strike <= 0 || premium < 0 || lotSize < 1 || spotExpiry < 0)
        throw new Error("Check option parameters.");
      const intrinsic = Math.max(0, spotExpiry - strike);
      const netPerUnit = intrinsic - premium;
      const totalPnl = netPerUnit * lotSize;
      const breakeven = strike + premium;
      const steps = [-0.04, -0.02, 0, 0.02, 0.04].map((d) => {
        const s = Math.round(strike * (1 + d));
        return {
          label: String(s),
          value: (Math.max(0, s - strike) - premium) * lotSize,
        };
      });
      return {
        primaryLabel: "Expiry Payoff (Long Call)",
        primaryValue: totalPnl,
        unit: "INR",
        metrics: [
          { label: "Break-even spot", value: breakeven.toLocaleString("en-IN") },
          { label: "Max loss (premium)", value: fmtInr(-premium * lotSize) },
        ],
        series: steps,
        formula: "Payoff = (max(0, Spot − Strike) − Premium) × Lot Size",
        explanation: "Calculates expiry profit or loss for a long European-style call option.",
        assumptions: "Held to expiration; excludes brokerage, STT, and margin interest.",
        limitations: "Does not compute interim Black-Scholes Greeks (Delta, Theta, Vega) prior to expiry.",
      };
    }

    case "futures-margin": {
      const { futuresPrice, lotSize, lots, marginPct } = p;
      if (futuresPrice <= 0 || lotSize < 1 || lots < 1 || marginPct <= 0)
        throw new Error("All futures inputs must be positive.");
      const notional = futuresPrice * lotSize * lots;
      const margin = notional * (marginPct / 100);
      const leverage = 100 / marginPct;
      return {
        primaryLabel: "Estimated Margin Required",
        primaryValue: margin,
        unit: "INR",
        metrics: [
          { label: "Notional contract exposure", value: fmtInr(notional) },
          { label: "Implied leverage", value: `${leverage.toFixed(2)}×` },
        ],
        formula: "Margin = Futures Price × Lot Size × Lots × Margin%",
        explanation: "Estimates notional exposure and initial margin using your assumed SPAN + exposure margin percentage.",
        assumptions: "User-supplied margin percentage; actual exchange SPAN varies with volatility.",
        limitations: "Mark-to-market daily losses require additional free cash buffer.",
      };
    }

    case "dcf": {
      const { fcf, growth, wacc, terminalGrowth, sharesCr } = p;
      if (wacc <= terminalGrowth || sharesCr <= 0 || wacc <= 0)
        throw new Error("WACC must exceed terminal growth rate and shares must be positive.");
      let pvSum = 0;
      let currFcf = fcf;
      const series: { label: string; value: number }[] = [];
      for (let y = 1; y <= 5; y++) {
        currFcf = currFcf * (1 + growth / 100);
        const pv = currFcf / Math.pow(1 + wacc / 100, y);
        pvSum += pv;
        series.push({ label: `Y${y}`, value: pv });
      }
      const tv = (currFcf * (1 + terminalGrowth / 100)) / ((wacc - terminalGrowth) / 100);
      const pvTv = tv / Math.pow(1 + wacc / 100, 5);
      const totalEv = pvSum + pvTv;
      const perShare = totalEv / sharesCr;
      return {
        primaryLabel: "Implied Intrinsic Value per Share",
        primaryValue: perShare,
        unit: "INR",
        metrics: [
          { label: "Total DCF value (₹ Cr)", value: fmtInr(totalEv) },
          { label: "PV of terminal value", value: `${((pvTv / totalEv) * 100).toFixed(1)}% of total` },
        ],
        series,
        formula: "Value = Σ [FCFₜ ÷ (1+WACC)ᵗ] + [FCF₅(1+g) ÷ (WACC−g)] ÷ (1+WACC)⁵",
        explanation: "Two-stage 5-year Discounted Cash Flow valuation using projected FCF and Gordon terminal value.",
        assumptions: "Unlevered valuation ignoring net debt adjustment unless entered directly.",
        limitations: "Highly sensitive to small changes in WACC and terminal growth rate.",
      };
    }

    case "graham-number": {
      const { eps, bvps, marketPrice } = p;
      if (eps < 0 || bvps < 0 || marketPrice <= 0)
        throw new Error("EPS and Book Value must be non-negative for Graham Number.");
      const graham = Math.sqrt(22.5 * eps * bvps);
      const upside = ((graham - marketPrice) / marketPrice) * 100;
      return {
        primaryLabel: "Graham Number (Defensive Ceiling)",
        primaryValue: graham,
        unit: "INR",
        metrics: [
          { label: "Current price", value: fmtInr(marketPrice) },
          { label: "Discount / Premium vs Graham", value: `${upside >= 0 ? "+" : ""}${upside.toFixed(1)}%` },
        ],
        formula: "Graham Number = √(22.5 × EPS × BVPS)",
        explanation: "Benjamin Graham's defensive upper valuation benchmark combining P/E ≤ 15 and P/B ≤ 1.5.",
        assumptions: "Positive earnings and positive book value.",
        limitations: "Not suited for asset-light technology/FMCG businesses or cyclical troughs.",
      };
    }

    case "pe-valuation": {
      const { eps, targetPe, marketPrice } = p;
      if (eps <= 0 || targetPe <= 0 || marketPrice <= 0)
        throw new Error("EPS, P/E, and market price must be positive.");
      const implied = eps * targetPe;
      const currentPe = marketPrice / eps;
      return {
        primaryLabel: "Implied Price at Target P/E",
        primaryValue: implied,
        unit: "INR",
        metrics: [
          { label: "Current P/E", value: `${currentPe.toFixed(2)}×` },
          { label: "Implied difference", value: `${(((implied - marketPrice) / marketPrice) * 100).toFixed(1)}%` },
        ],
        formula: "Implied Value = EPS × Fair P/E Multiple",
        explanation: "Estimates fair equity price by applying a normalised earnings multiple to EPS.",
        assumptions: "Recurring normalised earnings without extraordinary one-off items.",
        limitations: "Ignores balance-sheet debt, cash reserves, and capital intensity.",
      };
    }

    case "pb-valuation": {
      const { bvps, targetPb, marketPrice } = p;
      if (bvps <= 0 || targetPb <= 0 || marketPrice <= 0)
        throw new Error("BVPS, P/B, and market price must be positive.");
      const implied = bvps * targetPb;
      const currentPb = marketPrice / bvps;
      return {
        primaryLabel: "Implied Price at Target P/B",
        primaryValue: implied,
        unit: "INR",
        metrics: [
          { label: "Current P/B", value: `${currentPb.toFixed(2)}×` },
          { label: "Implied difference", value: `${(((implied - marketPrice) / marketPrice) * 100).toFixed(1)}%` },
        ],
        formula: "Implied Value = Book Value per Share × Fair P/B",
        explanation: "Commonly used for banks, NBFCs, and capital-intensive financials where book equity drives earnings.",
        assumptions: "Reported book value reflects fair asset quality without unprovided NPAs.",
        limitations: "Less meaningful for intangible-heavy software or consumer brand companies.",
      };
    }

    case "enterprise-value": {
      const { marketCap, totalDebt, cash } = p;
      if (marketCap < 0 || totalDebt < 0 || cash < 0)
        throw new Error("Inputs must be non-negative.");
      const ev = marketCap + totalDebt - cash;
      return {
        primaryLabel: "Enterprise Value (₹ Cr)",
        primaryValue: ev,
        unit: "INR",
        metrics: [
          { label: "Net debt", value: fmtInr(totalDebt - cash) },
          { label: "Debt % of Market Cap", value: marketCap > 0 ? `${((totalDebt / marketCap) * 100).toFixed(1)}%` : "—" },
        ],
        formula: "EV = Market Cap + Total Debt − Cash & Equivalents",
        explanation: "Represents total theoretical takeover value of the operating business across debt and equity holders.",
        assumptions: "Excludes minority interest and preferred equity unless added to debt.",
        limitations: "Book debt may differ from market value of long-term obligations.",
      };
    }

    case "ev-ebitda": {
      const { ev, ebitda } = p;
      if (ebitda <= 0) throw new Error("EBITDA must be positive.");
      const mult = ev / ebitda;
      return {
        primaryLabel: "EV / EBITDA Multiple",
        primaryValue: mult,
        unit: "RATIO",
        metrics: [
          { label: "Pre-tax operating yield", value: `${((ebitda / ev) * 100).toFixed(2)}%` },
        ],
        formula: "EV/EBITDA = Enterprise Value ÷ Annual EBITDA",
        explanation: "Capital-structure-neutral valuation multiple comparing enterprise value to operating cash profit.",
        assumptions: "Positive trailing or forward EBITDA.",
        limitations: "Ignores maintenance capex requirements and working capital intensity.",
      };
    }

    case "peg-ratio": {
      const { pe, epsGrowth } = p;
      if (pe < 0 || epsGrowth <= 0) throw new Error("Growth rate must be positive.");
      const peg = pe / epsGrowth;
      return {
        primaryLabel: "PEG Ratio",
        primaryValue: peg,
        unit: "RATIO",
        metrics: [
          { label: "Reference benchmark", value: peg < 1 ? "Below 1.0 (growth-adjusted discount)" : "Above 1.0" },
        ],
        formula: "PEG = P/E Ratio ÷ Expected Annual EPS Growth (%)",
        explanation: "Normalises a stock's P/E multiple by its expected medium-term earnings growth rate.",
        assumptions: "Sustained multi-year EPS CAGR.",
        limitations: "Sensitive to optimistic analyst growth estimates; ignores ROE and dividend yield.",
      };
    }

    case "roe": {
      const { netProfit, equity } = p;
      if (equity <= 0) throw new Error("Shareholders' equity must be positive.");
      const roePct = (netProfit / equity) * 100;
      return {
        primaryLabel: "Return on Equity (ROE)",
        primaryValue: roePct,
        unit: "PCT",
        metrics: [
          { label: "Net profit (₹ Cr)", value: fmtInr(netProfit) },
          { label: "Equity base (₹ Cr)", value: fmtInr(equity) },
        ],
        formula: "ROE = (Net Profit ÷ Shareholders' Equity) × 100",
        explanation: "Measures annual profit generated per rupee of shareholders' equity.",
        assumptions: "Uses closing or average shareholders' equity.",
        limitations: "High financial leverage can inflate ROE while increasing balance-sheet risk.",
      };
    }

    case "roce": {
      const { ebit, capitalEmployed } = p;
      if (capitalEmployed <= 0) throw new Error("Capital employed must be positive.");
      const rocePct = (ebit / capitalEmployed) * 100;
      return {
        primaryLabel: "Return on Capital Employed (ROCE)",
        primaryValue: rocePct,
        unit: "PCT",
        metrics: [
          { label: "EBIT (₹ Cr)", value: fmtInr(ebit) },
          { label: "Capital employed (₹ Cr)", value: fmtInr(capitalEmployed) },
        ],
        formula: "ROCE = (EBIT ÷ Capital Employed) × 100",
        explanation: "Evaluates operating return on combined debt and equity capital before financing costs.",
        assumptions: "Capital employed = Total Assets − Current Liabilities (or Equity + Debt).",
        limitations: "Older depreciated asset bases can overstate ROCE relative to replacement cost.",
      };
    }

    case "margin-of-safety": {
      const { intrinsic, marketPrice } = p;
      if (intrinsic <= 0 || marketPrice < 0)
        throw new Error("Intrinsic value must be positive.");
      const mos = ((intrinsic - marketPrice) / intrinsic) * 100;
      return {
        primaryLabel: "Margin of Safety",
        primaryValue: mos,
        unit: "PCT",
        metrics: [
          { label: "Rupee buffer per share", value: fmtInr(intrinsic - marketPrice) },
        ],
        formula: "Margin of Safety = ((Intrinsic Value − Market Price) ÷ Intrinsic Value) × 100",
        explanation: "Quantifies the valuation cushion protecting against forecast errors.",
        assumptions: "Relies on an independent intrinsic value estimate.",
        limitations: "If intrinsic value assumptions are flawed, calculated margin of safety is illusory.",
      };
    }

    case "ddm": {
      const { d0, growth, costOfEquity } = p;
      if (costOfEquity <= growth || d0 < 0)
        throw new Error("Cost of equity must exceed dividend growth rate.");
      const d1 = d0 * (1 + growth / 100);
      const val = d1 / ((costOfEquity - growth) / 100);
      return {
        primaryLabel: "DDM Intrinsic Share Price",
        primaryValue: val,
        unit: "INR",
        metrics: [
          { label: "Next-year dividend D₁", value: fmtInr(d1) },
        ],
        formula: "P₀ = D₀(1 + g) ÷ (r − g)",
        explanation: "Gordon Growth Model valuing mature dividend-paying firms from perpetual dividend growth.",
        assumptions: "Perpetual constant dividend growth rate strictly below cost of equity.",
        limitations: "Unusable for non-dividend or high-reinvestment growth companies.",
      };
    }

    case "wacc": {
      const { equity, debt, ke, kd, tax } = p;
      const total = equity + debt;
      if (total <= 0) throw new Error("Total capital (equity + debt) must be positive.");
      const afterTaxKd = kd * (1 - tax / 100);
      const waccPct = (equity / total) * ke + (debt / total) * afterTaxKd;
      return {
        primaryLabel: "Weighted Average Cost of Capital",
        primaryValue: waccPct,
        unit: "PCT",
        metrics: [
          { label: "Equity weight", value: `${((equity / total) * 100).toFixed(1)}%` },
          { label: "After-tax cost of debt", value: `${afterTaxKd.toFixed(2)}%` },
        ],
        formula: "WACC = (E/V × Kₑ) + (D/V × Kd × (1 − Tax))",
        explanation: "Blended hurdle rate across equity and after-tax debt financing.",
        assumptions: "Target capital weights remain stable over the forecast horizon.",
        limitations: "Market values of debt and beta estimates change over credit cycles.",
      };
    }

    case "capm": {
      const { rf, beta, rm } = p;
      const ke = rf + beta * (rm - rf);
      return {
        primaryLabel: "CAPM Expected Return (Kₑ)",
        primaryValue: ke,
        unit: "PCT",
        metrics: [
          { label: "Equity risk premium", value: `${(rm - rf).toFixed(2)}%` },
          { label: "Beta risk contribution", value: `${(beta * (rm - rf)).toFixed(2)}%` },
        ],
        formula: "Kₑ = Rf + β × (Rm − Rf)",
        explanation: "Estimates required cost of equity from risk-free rate, systematic beta, and market risk premium.",
        assumptions: "Single-factor market beta model.",
        limitations: "Historical beta does not guarantee future covariance or capture small-cap/liquidity premia.",
      };
    }

    case "bond-price": {
      const { face, couponRate, ytm, years, freq } = p;
      if (face <= 0 || years < 1 || ![1, 2].includes(freq))
        throw new Error("Check face value, maturity, and frequency (1 or 2).");
      const price = bondPriceValue(face, couponRate, ytm, years, freq);
      return {
        primaryLabel: "Clean Bond Fair Price",
        primaryValue: price,
        unit: "INR",
        metrics: [
          { label: "Premium / Discount to Par", value: fmtInr(price - face) },
        ],
        formula: "Price = Σ [C ÷ (1 + y/k)ᵗ] + Face ÷ (1 + y/k)ⁿ",
        explanation: "Discounts remaining semi-annual or annual coupons and principal redemption at the target YTM.",
        assumptions: "Flat yield curve across maturities; valued on a coupon date.",
        limitations: "Does not include accrued interest between coupon dates or call/put embedded options.",
      };
    }

    case "current-yield": {
      const { face, couponRate, marketPrice } = p;
      if (face <= 0 || marketPrice <= 0 || couponRate < 0)
        throw new Error("Face value and market price must be positive.");
      const annualCoupon = face * (couponRate / 100);
      const cy = (annualCoupon / marketPrice) * 100;
      return {
        primaryLabel: "Current Yield",
        primaryValue: cy,
        unit: "PCT",
        metrics: [{ label: "Annual coupon cash flow", value: fmtInr(annualCoupon) }],
        formula: "Current Yield = (Annual Coupon ÷ Market Price) × 100",
        explanation: "Measures annual coupon cash return relative to current bond purchase price.",
        assumptions: "Assumes clean price entry.",
        limitations: "Ignores capital gain/loss at maturity and time value of money.",
      };
    }

    case "ytm": {
      const { face, couponRate, price, years, freq } = p;
      if (face <= 0 || price <= 0 || years < 1 || ![1, 2].includes(freq))
        throw new Error("Check face value, price, maturity, and frequency.");
      let lo = -50;
      let hi = 100;
      for (let i = 0; i < 80; i++) {
        const mid = (lo + hi) / 2;
        if (bondPriceValue(face, couponRate, mid, years, freq) > price) lo = mid;
        else hi = mid;
      }
      const ytmPct = (lo + hi) / 2;
      return {
        primaryLabel: "Yield to Maturity (YTM)",
        primaryValue: ytmPct,
        unit: "PCT",
        metrics: [
          { label: "Annual coupon", value: fmtInr((face * couponRate) / 100) },
          { label: "Price vs Par", value: `${(((price - face) / face) * 100).toFixed(2)}%` },
        ],
        formula: "Solves y such that PV(Coupons + Face at y) = Current Price",
        explanation: "Internal rate of return earned if the bond is held to maturity and coupons reinvest at YTM.",
        assumptions: "No default and coupons reinvested at the solved YTM.",
        limitations: "Reinvestment rate risk if prevailing yields fall before maturity.",
      };
    }

    case "duration": {
      const { face, couponRate, ytm, years, freq } = p;
      if (face <= 0 || years < 1 || ![1, 2].includes(freq))
        throw new Error("Check bond duration parameters.");
      const n = Math.round(years * freq);
      const c = (face * (couponRate / 100)) / freq;
      const r = ytm / 100 / freq;
      let weightedPv = 0;
      let totalPv = 0;
      for (let t = 1; t <= n; t++) {
        const cf = t === n ? c + face : c;
        const pv = cf / Math.pow(1 + r, t);
        weightedPv += (t / freq) * pv;
        totalPv += pv;
      }
      const mac = totalPv > 0 ? weightedPv / totalPv : 0;
      return {
        primaryLabel: "Macaulay Duration",
        primaryValue: mac,
        unit: "YEARS",
        metrics: [
          { label: "Bond PV", value: fmtInr(totalPv) },
          { label: "Modified duration", value: `${(mac / (1 + ytm / 100 / freq)).toFixed(3)} yrs` },
        ],
        formula: "Macaulay Duration = Σ [t × PV(CFₜ)] ÷ Bond Price",
        explanation: "Weighted average time in years until a bondholder receives all cash flows.",
        assumptions: "Option-free fixed-coupon bond.",
        limitations: "First-order linear duration; convexity causes divergence on large yield moves.",
      };
    }

    case "modified-duration": {
      const { macaulay, ytm, freq, bpsShock } = p;
      if (macaulay < 0 || freq < 1) throw new Error("Check duration inputs.");
      const mod = macaulay / (1 + ytm / 100 / freq);
      const estPctChange = -mod * (bpsShock / 100);
      return {
        primaryLabel: "Modified Duration",
        primaryValue: mod,
        unit: "YEARS",
        metrics: [
          { label: `Est. price change (${bpsShock} bps)`, value: `${estPctChange >= 0 ? "+" : ""}${estPctChange.toFixed(2)}%` },
        ],
        formula: "Modified Duration = Macaulay Duration ÷ (1 + YTM ÷ k)",
        explanation: "Measures linear bond price sensitivity to a 100 bps parallel shift in yields.",
        assumptions: "Small parallel yield curve shift without convexity adjustment.",
        limitations: "Underestimates price gains and overestimates price drops for large yield shocks.",
      };
    }

    case "accrued-interest": {
      const { face, couponRate, daysElapsed, daysInPeriod, freq } = p;
      if (face <= 0 || daysInPeriod <= 0 || daysElapsed < 0 || ![1, 2].includes(freq))
        throw new Error("Check accrued interest parameters.");
      const periodCoupon = (face * (couponRate / 100)) / freq;
      const accrued = periodCoupon * (daysElapsed / daysInPeriod);
      return {
        primaryLabel: "Accrued Interest",
        primaryValue: accrued,
        unit: "INR",
        metrics: [
          { label: "Full period coupon", value: fmtInr(periodCoupon) },
        ],
        formula: "Accrued = Period Coupon × (Days Elapsed ÷ Days in Period)",
        explanation: "Interest earned since the last coupon date, added to clean price to determine dirty invoice price.",
        assumptions: "Uses user-entered day-count ratio (Actual/Actual or 30/360 per issue).",
        limitations: "Verify exact day-count convention and ex-interest date in the bond prospectus.",
      };
    }

    case "fd": {
      const { principal, rate, years, freq } = p;
      if (principal < 0 || rate < 0 || years <= 0 || freq < 1)
        throw new Error("Check FD inputs.");
      const maturity = principal * Math.pow(1 + rate / (100 * freq), freq * years);
      return {
        primaryLabel: "FD Maturity Value",
        primaryValue: maturity,
        unit: "INR",
        metrics: [
          { label: "Principal deposited", value: fmtInr(principal) },
          { label: "Total interest earned", value: fmtInr(maturity - principal) },
        ],
        formula: "Maturity = P × (1 + r ÷ n)^(n × t)",
        explanation: "Calculates bank/corporate Fixed Deposit maturity value with configurable compounding frequency.",
        assumptions: "Pre-tax return; TDS and slab taxation apply per Income Tax rules.",
        limitations: "Premature withdrawal penalties may reduce effective interest rate.",
      };
    }

    case "rd": {
      const { monthly, rate, months } = p;
      if (monthly < 0 || rate < 0 || months < 1)
        throw new Error("Check RD inputs.");
      const qRate = rate / 400;
      let maturity = 0;
      for (let m = 0; m < months; m++) {
        const remQuarters = (months - m) / 3;
        maturity += monthly * Math.pow(1 + qRate, remQuarters);
      }
      const invested = monthly * months;
      return {
        primaryLabel: "RD Maturity Value",
        primaryValue: maturity,
        unit: "INR",
        metrics: [
          { label: "Total deposited", value: fmtInr(invested) },
          { label: "Interest earned", value: fmtInr(maturity - invested) },
        ],
        formula: "Sum of each monthly deposit compounded quarterly for remaining quarters",
        explanation: "Follows standard Indian bank Recurring Deposit quarterly compounding convention.",
        assumptions: "Timely monthly instalments with no missed deposits.",
        limitations: "Pre-tax maturity value; interest is taxable on accrual/receipt.",
      };
    }

    case "financial-independence": {
      const { annualExpense, swr, currentCorpus, annualSavings, realReturn } = p;
      if (annualExpense <= 0 || swr <= 0 || currentCorpus < 0 || annualSavings < 0)
        throw new Error("Expenses and safe withdrawal rate must be positive.");
      const targetCorpus = annualExpense / (swr / 100);
      let corpus = currentCorpus;
      let yrs = 0;
      const series: { label: string; value: number }[] = [];
      while (corpus < targetCorpus && yrs < 60) {
        corpus = corpus * (1 + realReturn / 100) + annualSavings;
        yrs++;
        if (yrs % 2 === 0 || corpus >= targetCorpus)
          series.push({ label: `Y${yrs}`, value: corpus });
      }
      return {
        primaryLabel: "Target FIRE Corpus (Today's ₹)",
        primaryValue: targetCorpus,
        unit: "INR",
        metrics: [
          { label: "Years to target", value: corpus >= targetCorpus ? `${yrs} years` : "60+ years" },
          { label: "Remaining gap today", value: fmtInr(Math.max(0, targetCorpus - currentCorpus)) },
        ],
        series,
        formula: "Target Corpus = Annual Expenses ÷ Safe Withdrawal Rate",
        explanation: "Estimates required real corpus and years needed at your real savings rate and return assumption.",
        assumptions: "All figures in real (inflation-adjusted) rupees.",
        limitations: "Healthcare inflation, tax changes, and sequence-of-returns risk can shift safe withdrawal rates.",
      };
    }
  }
}
