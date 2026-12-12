import type {
  Article,
  Ipo,
  Filing,
  CalendarEvent,
  Desk,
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
export const demoNews: Article[] = [
  [
    "rbi-policy-watch",
    "RBI policy watch: What markets are watching next",
    "economy",
    "An illustrative briefing on the signals investors look for in a monetary policy statement, from inflation projections to the language around liquidity.",
  ],
  [
    "banking-earnings-brief",
    "Banking earnings in focus as investors track deposit costs",
    "banking",
    "An example of how deposit growth and funding costs can shape bank earnings and net interest margins.",
  ],
  [
    "smallcap-filing-brief",
    "What to look for in a small-cap company’s order-win filing",
    "corporate",
    "This example breaks down a typical order announcement and the context needed to assess its size and timing.",
  ],
  [
    "global-risk-brief",
    "Global cues: Why bond yields matter for Indian equities",
    "global_markets",
    "A sample briefing on how global borrowing costs can affect financial markets in India.",
  ],
  [
    "ipo-document-brief",
    "Reading an IPO prospectus: Three figures worth checking",
    "ipos",
    "A sample explainer covering issue size, fresh shares, an offer for sale and the use of proceeds.",
  ],
].map(([slug, headline, category, summary], index) => ({
  id: slug,
  slug,
  headline,
  category,
  summary,
  source_id: source.id,
  source_url: "",
  source,
  what_happened: summary,
  why_it_matters:
    "This development example shows where editorial context accompanies a verified disclosure. Check the original announcement and its limitations before relying on a financial claim.",
  companies: [],
  sectors: [category],
  important_numbers: [],
  is_breaking: false,
  is_sponsored: false,
  sponsor_disclosure: null,
  correction_note: null,
  status: "published",
  published_at: new Date(
    new Date(published).getTime() - index * 24 * 60000,
  ).toISOString(),
  updated_at: published,
}));
export const demoIpos: Ipo[] = [
  ["aranya-renewables", "Aranya Renewables", "mainboard", "open", 218, 230, 65],
  ["meridian-circuits", "Meridian Circuits", "sme", "upcoming", 102, 108, 1200],
  ["nilaya-logistics", "Nilaya Logistics", "mainboard", "listed", 310, 325, 45],
].map(([slug, name, segment, status, low, high, lot]) => ({
  id: String(slug),
  slug: String(slug),
  company_name: String(name),
  segment: String(segment),
  status: String(status),
  price_low: Number(low),
  price_high: Number(high),
  lot_size: Number(lot),
  description:
    "A fictional business used to demonstrate the issue research workspace. Financial figures and offer documents have not been supplied.",
  exchange: null,
  open_date: null,
  close_date: null,
  allotment_date: null,
  listing_date: null,
  issue_size_rupees: null,
  fresh_issue_rupees: null,
  offer_for_sale_rupees: null,
  promoters: [],
  lead_managers: [],
  registrar: null,
  purpose: null,
  rhp_url: null,
  drhp_url: null,
  official_allotment_url: null,
  financials: {},
  strengths: [],
  risks: [],
  source_id: source.id,
  source_url: "",
  source,
  verified_at: published,
}));
export const demoFilings: Filing[] = [
  [
    "Meridian Circuits",
    "Board approves capital expenditure plan",
    "board_meeting",
    "Electronics",
  ],
  [
    "Aranya Renewables",
    "Quarterly financial results submitted",
    "financial_results",
    "Energy",
  ],
  [
    "Nilaya Logistics",
    "Company announces new logistics contract",
    "order_win",
    "Logistics",
  ],
].map(([company, title, category, sector], index) => ({
  id: "filing-" + index,
  company_name: company,
  symbol: null,
  title,
  category,
  sector,
  summary:
    "Illustrative disclosure. A verified record would contain an original summary and a link to the source document.",
  document_url: "",
  source_id: source.id,
  source,
  announced_at: new Date(
    new Date(published).getTime() - index * 30 * 60000,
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
  ],
  [
    "fed",
    "US Federal Reserve briefing",
    "international",
    "high",
    "2026-12-16T18:00:00Z",
  ],
  [
    "listing",
    "Aranya Renewables listing",
    "india",
    "medium",
    "2026-12-18T04:30:00Z",
  ],
].map(([id, title, region, importance, starts_at]) => ({
  id,
  title,
  region,
  importance,
  starts_at,
  ends_at: null,
  category: "economic_event",
  previous_value: null,
  consensus_value: null,
  actual_value: null,
  source_id: source.id,
  source_url: "",
  source,
  verified_at: published,
}));
export const demoDesk: Desk = {
  state: "demo",
  news: demoNews,
  ipos: demoIpos,
  filings: demoFilings,
  events: demoEvents,
  quotes: [],
};
