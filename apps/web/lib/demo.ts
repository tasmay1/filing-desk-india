import type {
  Article,
  Ipo,
  Filing,
  CalendarEvent,
  Desk,
  Quote,
  Subscription,
} from "@filing-desk/shared";
export const isDemo = () =>
  process.env.NODE_ENV === "development" &&
  process.env.FILING_DESK_DEMO === "true";
const published = "2026-12-11T05:12:00Z";
const source = {
  id: "demo-source",
  name: "Development example",
  homepage_url: "",
  reliability: "illustrative",
};
const briefs = [
  [
    "rbi-policy-watch",
    "What the next RBI decision could mean for markets",
    "economy",
    "From inflation to liquidity, the key signals to watch in the central bank’s next policy statement.",
    "The Reserve Bank of India’s Monetary Policy Committee sets the policy repo rate. Its statements also cover the inflation outlook, projections for growth and the balance of risks to each forecast.",
    "Borrowers often look first at the headline rate. The timing of any change to a loan can depend on the rate it tracks and its reset date. For bond investors, a shift in the inflation forecast can matter even when the policy rate stays the same.",
  ],
  [
    "banking-earnings-brief",
    "Banking earnings in focus as investors track deposit costs",
    "banking",
    "Why growth in deposits and the mix of funding can change a bank’s interest margin.",
    "Banks pay different rates on current accounts, savings deposits and fixed deposits. When more funds move into higher-paying term deposits, the average cost of funding can rise.",
    "Compare changes in the yield on loans with changes in deposit costs. A bank can report higher lending volumes while earning a smaller spread on each rupee.",
  ],
  [
    "smallcap-filing-brief",
    "What to look for in a small-cap company’s order-win filing",
    "corporate",
    "Contract size, delivery dates and cancellation terms can change the significance of an order.",
    "An order announcement usually identifies a customer, an award value and an execution period. A letter of intent may still depend on a final contract.",
    "A multi-year award may contribute revenue over several reporting periods. Check whether the announced value includes taxes or work assigned to partners before comparing it with annual sales.",
  ],
  [
    "global-risk-brief",
    "Global cues: Why bond yields matter for Indian equities",
    "global_markets",
    "How changes in global borrowing costs can influence capital flows and the rupee.",
    "Bond yields move inversely to prices. A change in inflation expectations or the expected path of policy rates can shift yields across maturities.",
    "International investors compare assets across currencies. Higher overseas yields can affect that comparison, but exchange rates, hedging costs and local earnings also influence allocations.",
  ],
  [
    "ipo-document-brief",
    "Reading an IPO prospectus: Three figures worth checking",
    "ipos",
    "Follow the money from the headline offer size to the amount the issuer actually receives.",
    "The cover of a prospectus separates the fresh issue from the offer for sale. The objects of the offer describe how the company intends to use its net proceeds.",
    "Only the fresh issue raises new capital for the company. Subtracting estimated offer expenses reveals how much could be available to repay debt or finance a project.",
  ],
  [
    "inflation-guide",
    "How to read India’s next inflation release",
    "economy",
    "Food prices and the comparison period can both affect headline inflation.",
    "The consumer price index tracks a weighted basket of household purchases. Annual inflation compares this month’s index with the same month a year earlier.",
    "A large price change a year ago can affect the annual growth rate even when recent prices are stable. Look at month-on-month changes and category contributions too.",
  ],
  [
    "results-cash-flow",
    "Why profits and operating cash flow can move apart",
    "quarterly_results",
    "Receivables and inventory can explain why higher earnings do not immediately translate into cash.",
    "Companies can recognise revenue before a customer settles an invoice. Those amounts appear in trade receivables until payment arrives.",
    "Compare the movement in receivables with subsequent collections. Seasonal demand, longer payment terms and overdue bills can each have different implications for working capital.",
  ],
  [
    "gold-currency",
    "What connects domestic gold prices with the rupee?",
    "commodities",
    "The exchange rate helps explain differences between local and global benchmark prices.",
    "International gold is commonly quoted in US dollars per troy ounce. A domestic comparison involves both a conversion into rupees and a change in the unit of weight.",
    "Currency moves, import duties and local demand can push domestic prices in a different direction from the international benchmark.",
  ],
];
export const demoNews: Article[] = briefs.map(
  (
    [slug, headline, category, summary, what_happened, why_it_matters],
    index,
  ) => ({
    id: slug,
    slug,
    headline,
    category,
    summary,
    source_id: source.id,
    source_url: "",
    source,
    what_happened,
    why_it_matters,
    companies: [],
    sectors: [category],
    important_numbers: [],
    is_breaking: index === 1,
    is_sponsored: false,
    sponsor_disclosure: null,
    correction_note: null,
    status: "published",
    published_at: new Date(
      Date.parse(published) - index * 24 * 60000,
    ).toISOString(),
    updated_at: published,
  }),
);
const issues = [
  {
    name: "Aranya Renewables",
    segment: "mainboard",
    status: "open",
    low: 218,
    high: 230,
    lot: 65,
    dates: ["2026-12-10", "2026-12-14", "2026-12-15", "2026-12-18"],
    size: 820,
    fresh: 620,
    business: "builds and maintains solar power projects for industrial parks",
    purpose:
      "Fund solar installations and repay part of the company’s project debt.",
    strength: "Long-term contracts with industrial customers",
    risk: "Delays in grid connections and land approvals",
  },
  {
    name: "Meridian Circuits",
    segment: "sme",
    status: "upcoming",
    low: 102,
    high: 108,
    lot: 1200,
    dates: ["2026-12-16", "2026-12-18", "2026-12-21", "2026-12-23"],
    size: 54,
    fresh: 54,
    business: "manufactures printed circuit boards for electronics suppliers",
    purpose: "Install a second production line and finance inventory.",
    strength: "In-house testing and assembly facilities",
    risk: "Reliance on imported components",
  },
  {
    name: "Nilaya Logistics",
    segment: "mainboard",
    status: "listed",
    low: 310,
    high: 325,
    lot: 45,
    dates: ["2026-11-30", "2026-12-02", "2026-12-03", "2026-12-07"],
    size: 470,
    fresh: 310,
    business: "operates regional warehouses and a fleet of delivery vehicles",
    purpose: "Expand warehouse capacity and upgrade fleet tracking.",
    strength: "Established distribution routes across several states",
    risk: "Exposure to fuel costs and variable fleet utilisation",
  },
];
export const demoIpos: Ipo[] = issues.map((r, index) => {
  const slug = r.name.toLowerCase().replaceAll(" ", "-");
  return {
    id: slug,
    slug,
    company_name: r.name,
    segment: r.segment,
    status: r.status,
    price_low: r.low,
    price_high: r.high,
    lot_size: r.lot,
    description: r.name + " is a fictional company that " + r.business + ".",
    exchange: r.segment === "sme" ? "NSE SME" : "NSE, BSE",
    open_date: r.dates[0],
    close_date: r.dates[1],
    allotment_date: r.dates[2],
    listing_date: r.dates[3],
    issue_size_rupees: r.size * 1e7,
    fresh_issue_rupees: r.fresh * 1e7,
    offer_for_sale_rupees: (r.size - r.fresh) * 1e7,
    promoters: [],
    lead_managers: [],
    registrar: null,
    purpose: r.purpose,
    rhp_url: null,
    drhp_url: null,
    official_allotment_url: null,
    financials: {
      revenue_crore: {
        FY2024: [410, 38, 230][index],
        FY2025: [492, 45, 268][index],
        FY2026: [554, 57, 301][index],
      },
      profit_crore: {
        FY2024: [31, 3, 26][index],
        FY2025: [46, 4, 30][index],
        FY2026: [55, 6, 32][index],
      },
      debt_crore: {
        FY2024: [145, 11, 92][index],
        FY2025: [130, 14, 108][index],
        FY2026: [109, 12, 98][index],
      },
    },
    strengths: [r.strength],
    risks: [r.risk],
    source_id: source.id,
    source_url: "",
    source,
    verified_at: published,
  };
});
export function demoSubscriptions(id: string): Subscription[] {
  const issue = demoIpos.find((i) => i.id === id);
  if (!issue?.open_date || issue.status === "upcoming") return [];
  return [
    [0.72, 0.14, 0.54, 0.27, 0.44],
    [2.65, 0.91, 1.82, 0.72, 1.68],
    [4.22, 3.51, 4.32, 1.29, 3.88],
  ]
    .slice(0, issue.status === "listed" ? 3 : 2)
    .map(
      (
        [
          retail_multiple,
          qib_multiple,
          nii_multiple,
          employee_multiple,
          total_multiple,
        ],
        i,
      ) => {
        const time = new Date(
          Date.parse(issue.open_date!) + i * 86400000 + 5 * 3600000,
        ).toISOString();
        return {
          id: id + i,
          ipo_id: id,
          observed_at: time,
          verified_at: time,
          retail_multiple,
          qib_multiple,
          nii_multiple,
          employee_multiple,
          total_multiple,
        };
      },
    );
}
export const demoFilings: Filing[] = [
  [
    "Meridian Circuits",
    "MERIDIAN",
    "Board approves capital expenditure plan",
    "board_meeting",
    "Electronics",
    "The board approved an expansion of the assembly line. The company expects to complete the work in stages, subject to equipment delivery.",
  ],
  [
    "Aranya Renewables",
    "ARANYA",
    "Quarterly financial results submitted",
    "financial_results",
    "Energy",
    "The filing contains the standalone financial statements and a limited review of the quarter. It separates project revenue from maintenance fees.",
  ],
  [
    "Nilaya Logistics",
    "NILAYA",
    "Company announces new logistics contract",
    "order_win",
    "Logistics",
    "The company announced a warehousing contract covering two distribution centres. The example does not specify the order value.",
  ],
  [
    "Aranya Renewables",
    "ARANYA",
    "New project financing arrangement",
    "fundraising",
    "Energy",
    "The company outlined a term loan for equipment procurement. Drawdowns depend on completion of the construction milestones.",
  ],
  [
    "Meridian Circuits",
    "MERIDIAN",
    "Board committee membership updated",
    "management_change",
    "Electronics",
    "A change in committee composition was recorded following the annual general meeting.",
  ],
].map(([company_name, symbol, title, category, sector, summary], index) => ({
  id: "filing-" + index,
  company_name,
  symbol,
  title,
  category,
  sector,
  summary,
  document_url: "",
  source_id: source.id,
  source,
  announced_at: new Date(
    Date.parse(published) - index * 30 * 60000,
  ).toISOString(),
  verified_at: published,
}));
export const demoEvents: CalendarEvent[] = [
  [
    "cpi",
    "India CPI inflation release",
    "india",
    "high",
    "2026-12-14T12:00:00Z",
    "inflation",
  ],
  [
    "fed",
    "US Federal Reserve briefing",
    "international",
    "high",
    "2026-12-16T18:00:00Z",
    "monetary_policy",
  ],
  [
    "listing",
    "Aranya Renewables listing",
    "india",
    "medium",
    "2026-12-18T04:30:00Z",
    "ipo_listing",
  ],
  [
    "allotment",
    "Meridian Circuits allotment",
    "india",
    "low",
    "2026-12-21T10:00:00Z",
    "ipo_allotment",
  ],
  [
    "meridian-listing",
    "Meridian Circuits listing",
    "india",
    "medium",
    "2026-12-23T04:30:00Z",
    "ipo_listing",
  ],
].map(([id, title, region, importance, starts_at, category]) => ({
  id,
  title,
  region,
  importance,
  starts_at,
  ends_at: null,
  category,
  previous_value: null,
  consensus_value: null,
  actual_value: null,
  source_id: source.id,
  source_url: "",
  source,
  verified_at: published,
}));
// Illustrative curves exist only in the opt-in development desk. They are never API data.
const samples: [string, string, number, number, string?][] = [
  ["NIFTY", "Nifty 50", 24718.4, 0.62],
  ["SENSEX", "Sensex", 81486.21, 0.48],
  ["BANKNIFTY", "Bank Nifty", 53264.75, 0.31],
  ["INDIAVIX", "India VIX", 13.84, -1.28],
  ["USDINR", "USD/INR", 84.62, -0.12, "INR"],
  ["GIFTNIFTY", "Gift Nifty", 24723.5, 0.21],
  ["IXIC", "Nasdaq", 19128.8, 0.32],
  ["SPX", "S&P 500", 5970.15, -0.45],
  ["GOLD", "Gold", 2634.2, 0.74, "USD"],
  ["SILVER", "Silver", 31.41, -0.13, "USD"],
  ["CRUDE", "Crude Oil", 71.18, 1.11, "USD"],
  ["BTC", "Bitcoin", 92540.56, -0.64, "USD"],
];
function exampleSeries(): Quote[] {
  return samples.flatMap(
    ([symbol, display_name, end, percent, currency], i) => {
      const start = end / (1 + percent / 100);
      return Array.from({ length: 40 }, (_, k) => {
        const t = k / 39;
        const variation =
          (Math.sin(k * 1.13 + i * 3) +
            Math.sin(k * 2.65 + 2 * i) * 0.8 +
            Math.sin(k * 0.41 + i * 2) * 1.6) *
          0.09;
        const value =
          k === 39 ? end : start + (end - start) * (t + (k ? variation : 0));
        return {
          symbol,
          display_name,
          value: value.toFixed(i === 4 ? 4 : 2),
          change_percent: ((value / start - 1) * 100).toFixed(2),
          frequency: "delayed",
          observed_at: new Date(
            Date.parse(published) - (39 - k) * 120000,
          ).toISOString(),
          currency: currency ?? null,
          source_id: source.id,
          source,
        };
      });
    },
  );
}
export const demoDesk: Desk = {
  state: "demo",
  news: demoNews,
  ipos: demoIpos,
  filings: demoFilings,
  events: demoEvents,
  quotes: isDemo() ? exampleSeries() : [],
};
