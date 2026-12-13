export type GlossaryCategory =
  | "Stock markets"
  | "IPOs"
  | "Mutual funds"
  | "ETFs"
  | "Fixed income"
  | "Derivatives"
  | "Economics"
  | "Accounting"
  | "Financial ratios"
  | "Corporate actions"
  | "Technical analysis"
  | "Fundamental analysis"
  | "Valuation"
  | "Portfolio management";

export type GlossaryEntry = {
  id: string;
  term: string;
  category: GlossaryCategory;
  definition: string;
  formula?: string;
  example: string;
  calculatorHref?: string;
  calculatorLabel?: string;
};

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  "Stock markets",
  "IPOs",
  "Mutual funds",
  "ETFs",
  "Fixed income",
  "Derivatives",
  "Economics",
  "Accounting",
  "Financial ratios",
  "Corporate actions",
  "Technical analysis",
  "Fundamental analysis",
  "Valuation",
  "Portfolio management",
];

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: "market-capitalisation",
    term: "Market Capitalisation",
    category: "Stock markets",
    definition:
      "The total market value of a listed company's equity shares, calculated by multiplying the current share price by total outstanding shares.",
    formula: "Market Cap = Share Price × Total Outstanding Shares",
    example:
      "If a company has 50 crore shares trading at ₹400 each, its market capitalisation is ₹20,000 crore.",
  },
  {
    id: "market-breadth",
    term: "Market Breadth (Advance–Decline)",
    category: "Stock markets",
    definition:
      "A measure of how many stocks are rising versus falling on an exchange, indicating whether index gains are broad-based or concentrated in a few large weights.",
    formula: "Advance/Decline Ratio = Advancing Stocks ÷ Declining Stocks",
    example:
      "If Nifty 50 rises 0.5% while 1,400 NSE stocks decline and 600 advance, breadth is weak despite index gains.",
  },
  {
    id: "offer-for-sale-ofs",
    term: "Offer for Sale (OFS) in an IPO",
    category: "IPOs",
    definition:
      "The portion of an initial public offering where existing promoters or early shareholders sell their shares to the public. Proceeds from an OFS go to the selling shareholders rather than the company.",
    formula: "Total Issue Size = Fresh Issue + Offer for Sale",
    example:
      "In a ₹1,000 crore IPO comprising ₹300 crore fresh issue and ₹700 crore OFS, only ₹300 crore enters the company's balance sheet before issue expenses.",
    calculatorHref: "/calculators?tool=ipo",
    calculatorLabel: "IPO Minimum Investment Calculator",
  },
  {
    id: "drhp-rhp",
    term: "DRHP & RHP",
    category: "IPOs",
    definition:
      "The Draft Red Herring Prospectus (DRHP) is the preliminary SEBI filing containing business, risk, and financial disclosures. The Red Herring Prospectus (RHP) is the updated offer document filed with the RoC ahead of bidding with final dates and lot size.",
    example:
      "Investors verify debt repayment objects, contingent liabilities, and promoter holding dilution directly in the RHP before applying.",
  },
  {
    id: "sip-xirr",
    term: "SIP & XIRR",
    category: "Mutual funds",
    definition:
      "A Systematic Investment Plan (SIP) invests a fixed sum at regular intervals. XIRR (Extended Internal Rate of Return) calculates the annualised return across irregular or periodic cash flows and redemptions.",
    formula: "Σ CFᵢ ÷ (1 + XIRR)^((dᵢ − d₀) / 365) = 0",
    example:
      "Monthly ₹10,000 SIP instalments made on different dates require XIRR rather than simple CAGR to compute true annualised return.",
    calculatorHref: "/calculators?tool=sip",
    calculatorLabel: "SIP & XIRR Calculators",
  },
  {
    id: "tracking-error",
    term: "ETF Tracking Error",
    category: "ETFs",
    definition:
      "The standard deviation of the difference between an Exchange Traded Fund's (ETF) net asset value return and its underlying benchmark index return over a period.",
    formula: "Tracking Error = StdDev(R_fund − R_benchmark)",
    example:
      "A Nifty 50 ETF with low expense ratio and minimal cash drag typically exhibits lower tracking error than a thinly traded thematic fund.",
  },
  {
    id: "yield-to-maturity",
    term: "Yield to Maturity (YTM)",
    category: "Fixed income",
    definition:
      "The total annualised return anticipated on a bond if held until its scheduled maturity date, assuming all coupon payments are reinvested at the same rate.",
    formula: "Price = Σ [Coupon ÷ (1 + YTM)ᵗ] + Face Value ÷ (1 + YTM)ⁿ",
    example:
      "A ₹1,000 face-value bond paying 7.5% coupon trading at ₹960 has a YTM higher than its 7.5% coupon rate.",
    calculatorHref: "/calculators?category=fixed-income",
    calculatorLabel: "Fixed-Income Calculators",
  },
  {
    id: "modified-duration",
    term: "Modified Duration",
    category: "Fixed income",
    definition:
      "Measures the approximate percentage change in a bond's market price for a 100 basis points (1%) change in yield to maturity.",
    formula: "Modified Duration = Macaulay Duration ÷ (1 + YTM ÷ k)",
    example:
      "A G-Sec with a modified duration of 6.5 years falls roughly 6.5% in price if market yields rise by 1%.",
    calculatorHref: "/calculators?category=fixed-income",
    calculatorLabel: "Duration Calculator",
  },
  {
    id: "options-payoff",
    term: "Options Payoff & Intrinsic Value",
    category: "Derivatives",
    definition:
      "An option's payoff at expiry equals the intrinsic value minus the premium paid (for buyers). A call option has intrinsic value when spot exceeds strike; a put option has intrinsic value when strike exceeds spot.",
    formula: "Call Payoff = max(0, Spot − Strike) − Premium",
    example:
      "Buying a 24,500 Call at ₹120 breaks even at expiry at 24,620 before brokerage and statutory taxes.",
    calculatorHref: "/calculators?category=trading",
    calculatorLabel: "Options Payoff Calculator",
  },
  {
    id: "repo-rate-cpi",
    term: "Repo Rate & CPI Inflation",
    category: "Economics",
    definition:
      "The repo rate is the policy interest rate at which the Reserve Bank of India lends short-term funds to commercial banks against government securities. CPI measures retail consumer price inflation across food, fuel, and core baskets.",
    example:
      "When CPI stays persistently above the RBI's 4% (±2%) target band, the Monetary Policy Committee may hold or tighten the repo rate.",
  },
  {
    id: "operating-cash-flow",
    term: "Operating Cash Flow (OCF)",
    category: "Accounting",
    definition:
      "Cash generated from a company's core business operations after adjusting net profit for non-cash charges (depreciation) and working capital changes (receivables, inventory, payables).",
    formula: "OCF = Net Income + Non-Cash Expenses − Δ Working Capital",
    example:
      "Comparing cumulative OCF against cumulative net profit over 3–5 years tests earnings quality and cash conversion.",
  },
  {
    id: "roce-roe",
    term: "ROE & ROCE",
    category: "Financial ratios",
    definition:
      "Return on Equity (ROE) measures profit earned on shareholders' equity. Return on Capital Employed (ROCE) measures EBIT earned on total long-term capital (equity plus debt), making it useful for comparing leveraged and debt-free businesses.",
    formula: "ROCE = EBIT ÷ (Total Assets − Current Liabilities)",
    example:
      "A manufacturing firm with ₹120 crore EBIT and ₹600 crore capital employed generates a 20% ROCE.",
    calculatorHref: "/valuation-lab",
    calculatorLabel: "Open Valuation Lab",
  },
  {
    id: "buyback-vs-split-bonus",
    term: "Buyback, Stock Split & Bonus Issue",
    category: "Corporate actions",
    definition:
      "A share buyback uses company cash to repurchase and extinguish shares, reducing share count. A stock split divides existing face value into smaller units, while a bonus issue capitalises free reserves into additional shares without changing total equity value.",
    example:
      "A 1:5 split reduces face value from ₹10 to ₹2 and multiplies share count by 5 while keeping market cap unchanged.",
  },
  {
    id: "position-sizing-risk-reward",
    term: "Position Sizing & Risk-to-Reward",
    category: "Technical analysis",
    definition:
      "Position sizing determines how many shares or contracts to hold so that a stop-loss hit stays within a predefined capital risk limit (such as 1% of account equity).",
    formula: "Quantity = (Account Capital × Risk %) ÷ |Entry − Stop Loss|",
    example:
      "With ₹5,00,000 capital, 1% risk (₹5,000), entry ₹500, and stop-loss ₹475 (₹25 risk/share), maximum quantity is 200 shares.",
    calculatorHref: "/calculators?category=trading",
    calculatorLabel: "Position Sizing Calculator",
  },
  {
    id: "margin-of-safety-graham",
    term: "Margin of Safety & Graham Number",
    category: "Fundamental analysis",
    definition:
      "Margin of safety is the percentage discount between a stock's estimated intrinsic value and its market price, buffering analytical errors. The Graham Number estimates a defensive price ceiling using EPS and Book Value per share.",
    formula: "Graham Number = √(22.5 × EPS × Book Value per Share)",
    example:
      "With EPS ₹24 and Book Value ₹180, Graham Number = √(22.5 × 24 × 180) ≈ ₹311.77.",
    calculatorHref: "/valuation-lab",
    calculatorLabel: "Graham Number & DCF Lab",
  },
  {
    id: "dcf-wacc",
    term: "Discounted Cash Flow (DCF) & WACC",
    category: "Valuation",
    definition:
      "DCF estimates intrinsic enterprise or equity value by discounting projected future free cash flows to present value using the Weighted Average Cost of Capital (WACC) and adding a terminal value.",
    formula: "DCF = Σ [FCFₜ ÷ (1 + WACC)ᵗ] + Terminal Value ÷ (1 + WACC)ⁿ",
    example:
      "Small changes in terminal growth rate or WACC heavily influence DCF output, making sensitivity analysis essential.",
    calculatorHref: "/valuation-lab",
    calculatorLabel: "DCF & WACC Calculators",
  },
  {
    id: "portfolio-concentration",
    term: "Portfolio Concentration & Allocation",
    category: "Portfolio management",
    definition:
      "Concentration measures how much of a portfolio's total value sits in the top single holding or sector, highlighting idiosyncratic or sector-specific drawdown risk.",
    formula: "Single Holding Weight = Holding Value ÷ Total Portfolio Value × 100",
    example:
      "If one banking stock accounts for ₹3,50,000 of a ₹10,00,000 portfolio, single-stock concentration is 35%.",
    calculatorHref: "/portfolio",
    calculatorLabel: "Open Portfolio Tracker",
  },
];
