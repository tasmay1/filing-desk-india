/**
 * Official investor-relations pages of listed companies.
 *
 * Links only: no report, figure or text is copied from these sites. Every address was opened on
 * 26 December 2026 or, where a site refuses automated visits, taken from its indexed page
 * (TCS, Infosys, Hindustan Unilever, SBI, SEC EDGAR). Leave a link out rather than guess it.
 */
export type CompanyLinks = {
  investorHome?: string;
  results?: string;
  annualReports?: string;
  presentations?: string;
  earningsCalls?: string;
  announcements?: string;
  shareholding?: string;
  /** Companies also listed in the United States. */
  secReports?: string;
  secAnnual?: string;
};
export type CompanyProfile = {
  name: string;
  symbol: string;
  sector: string;
  /** One or two original sentences. No figures, rankings or opinions, so they stay true. */
  about: string;
  /** Registered names of companies in a similar business. */
  similar: string[];
  /** Other names used in stories. */
  aliases: string[];
  links: CompanyLinks;
};
export const companyProfiles: CompanyProfile[] = [
  {
    name: "Reliance Industries Limited",
    symbol: "RELIANCE",
    sector: "Energy, retail and telecom",
    about:
      "Runs oil refining and petrochemicals, the Jio telecom network and the Reliance Retail stores. It also produces oil and gas.",
    similar: ["Indian Oil Corporation Limited", "Bharat Petroleum Corporation Limited", "Bharti Airtel Limited", "Oil and Natural Gas Corporation Limited"],
    aliases: ["RIL"],
    links: {
      investorHome: "https://www.ril.com/investors/financial-reporting",
      results: "https://www.ril.com/investors/financial-reporting",
      annualReports: "https://www.ril.com/investors/financial-reporting/online-annual-report",
      presentations: "https://www.ril.com/investors/events-presentations",
      announcements: "https://www.ril.com/investor/resource-center/corporate-announcements",
      shareholding: "https://www.ril.com/investors/shareholders-information/shareholding-pattern",
    },
  },
  {
    name: "Tata Consultancy Services Limited",
    symbol: "TCS",
    sector: "IT services",
    about:
      "Provides IT services, consulting and outsourcing to large businesses around the world. It is part of the Tata group.",
    similar: ["Infosys Limited", "HCL Technologies Limited", "Wipro Limited", "Tech Mahindra Limited"],
    aliases: [],
    links: {
      investorHome: "https://www.tcs.com/investors",
      results: "https://www.tcs.com/investor-relations/financial-statements",
    },
  },
  {
    name: "HDFC Bank Limited",
    symbol: "HDFCBANK",
    sector: "Banking",
    about:
      "A private-sector bank that lends to individuals, small businesses and large companies. Its group includes life and general insurance, fund management and broking.",
    similar: ["ICICI Bank Limited", "Axis Bank Limited", "Kotak Mahindra Bank Limited", "State Bank of India"],
    aliases: [],
    links: {
      investorHome: "https://www.hdfc.bank.in/about-us/investor-relations",
      results: "https://www.hdfc.bank.in/about-us/investor-relations/financial-results",
      annualReports: "https://www.hdfc.bank.in/about-us/investor-relations/annual-reports",
      announcements: "https://www.hdfc.bank.in/about-us/investor-relations/disclosures-under-regulation-46-of-the-lodr",
      shareholding: "https://www.hdfc.bank.in/about-us/stakeholders-information/shareholding-ownership",
      secReports: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1144967&type=6-K",
      secAnnual: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1144967&type=20-F",
    },
  },
  {
    name: "Bharti Airtel Limited",
    symbol: "BHARTIARTL",
    sector: "Telecom",
    about:
      "Provides mobile, home broadband, digital TV and business connectivity in India, and mobile services in several African countries.",
    similar: ["Vodafone Idea Limited", "Reliance Industries Limited", "Tata Communications Limited"],
    aliases: ["Airtel"],
    links: {
      investorHome: "https://www.airtel.in/about-bharti/equity",
      results: "https://www.airtel.in/about-bharti/equity/results",
      annualReports: "https://www.airtel.in/about-bharti/equity/results/annual-results",
      announcements: "https://www.airtel.in/about-bharti/equity/disclosure-regulation-46-and-62",
    },
  },
  {
    name: "ICICI Bank Limited",
    symbol: "ICICIBANK",
    sector: "Banking",
    about:
      "A private-sector bank serving individuals and businesses in India and overseas. Its group includes life and general insurance, fund management and broking.",
    similar: ["HDFC Bank Limited", "Axis Bank Limited", "Kotak Mahindra Bank Limited", "State Bank of India"],
    aliases: [],
    links: {
      investorHome: "https://www.icici.bank.in/about-us/invest-relations",
      results: "https://www.icici.bank.in/about-us/qfr",
      annualReports: "https://www.icici.bank.in/about-us/annual",
      presentations: "https://www.icici.bank.in/about-us/investor",
      announcements: "https://www.icici.bank.in/about-us/disclosures-to-stock-exchanges",
      shareholding: "https://www.icici.bank.in/about-us/shareprice",
      secReports: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1103838&type=6-K",
      secAnnual: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1103838&type=20-F",
    },
  },
  {
    name: "State Bank of India",
    symbol: "SBIN",
    sector: "Banking",
    about:
      "A public-sector bank majority-owned by the Government of India, with branches across the country and overseas. Its group includes life insurance, credit cards and fund management.",
    similar: ["Bank of Baroda", "Punjab National Bank", "Canara Bank", "HDFC Bank Limited"],
    aliases: ["SBI"],
    links: {
      investorHome: "https://sbi.co.in/web/investor-relations",
      annualReports: "https://sbi.bank.in/en/web/investor-relations/annual-report",
      earningsCalls: "https://sbi.bank.in/en/web/investor-relations/webcast-audio-call",
    },
  },
  {
    name: "Infosys Limited",
    symbol: "INFY",
    sector: "IT services",
    about:
      "Provides IT services, consulting and software to businesses worldwide. Its shares also trade in New York.",
    similar: ["Tata Consultancy Services Limited", "HCL Technologies Limited", "Wipro Limited", "Tech Mahindra Limited"],
    aliases: [],
    links: {
      results: "https://www.infosys.com/investors/reports-filings.html",
      annualReports: "https://www.infosys.com/investors/reports-filings/annual-report.html",
      secReports: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1067491&type=6-K",
      secAnnual: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1067491&type=20-F",
    },
  },
  {
    name: "Hindustan Unilever Limited",
    symbol: "HINDUNILVR",
    sector: "Consumer goods",
    about:
      "Makes household, beauty, personal care and packaged food products sold across India. Unilever is its majority owner.",
    similar: ["ITC Limited", "Nestle India Limited", "Dabur India Limited", "Britannia Industries Limited"],
    aliases: ["HUL"],
    links: {
      results: "https://www.hul.co.in/investors/results-and-presentations/quarterly-results-and-webcasts/",
      annualReports: "https://www.hul.co.in/investors/annual-reports-and-performance-highlights/annual-reports/",
    },
  },
  {
    name: "Larsen & Toubro Limited",
    symbol: "LT",
    sector: "Engineering and construction",
    about:
      "Builds infrastructure, energy and industrial projects and makes heavy engineering and defence equipment. It also owns IT services and finance businesses.",
    similar: ["Siemens Limited", "Bharat Heavy Electricals Limited", "KEC International Limited"],
    aliases: ["L&T"],
    links: {
      investorHome: "https://investors.larsentoubro.com/",
      results: "https://investors.larsentoubro.com/Quarterly-Results-Archives.aspx",
    },
  },
  {
    name: "Axis Bank Limited",
    symbol: "AXISBANK",
    sector: "Banking",
    about:
      "A private-sector bank offering loans, deposits, cards and payments to individuals and businesses. Its group includes fund management, broking and consumer finance.",
    similar: ["HDFC Bank Limited", "ICICI Bank Limited", "Kotak Mahindra Bank Limited", "Indusind Bank Limited"],
    aliases: [],
    links: {
      investorHome: "https://www.axis.bank.in/shareholders-corner",
      results: "https://www.axis.bank.in/shareholders-corner/financial-results-and-other-presentation",
      annualReports: "https://www.axis.bank.in/shareholders-corner/shareholders-information/annual-reports",
      announcements: "https://www.axis.bank.in/shareholders-corner/disclosure-under-regulation-46-of-sebi-lodr",
    },
  },
  {
    name: "Sun Pharmaceutical Industries Limited",
    symbol: "SUNPHARMA",
    sector: "Pharmaceuticals",
    about:
      "Develops and makes branded and generic medicines, sold in India, the United States and other markets.",
    similar: ["Dr. Reddy’s Laboratories Limited", "Cipla Limited", "Lupin Limited", "Zydus Lifesciences Limited"],
    aliases: ["Sun Pharma"],
    links: {
      investorHome: "https://sunpharma.com/investors/",
      results: "https://sunpharma.com/quarterly-financials-transcripts-and-earnings-call-recordings/",
      annualReports: "https://sunpharma.com/investors-annual-reports-presentations/",
      presentations: "https://sunpharma.com/investors/investor-presentations/",
      announcements: "https://sunpharma.com/disclosure-under-regulation-30/",
    },
  },
  {
    name: "Maruti Suzuki India Limited",
    symbol: "MARUTI",
    sector: "Automobiles",
    about:
      "Makes and sells passenger cars and SUVs in India and exports them. Suzuki Motor of Japan is its majority owner.",
    similar: ["Hyundai Motor India Limited", "Mahindra and Mahindra Limited", "Tata Motors Passenger Vehicles Limited"],
    aliases: ["Maruti Suzuki"],
    links: {
      investorHome: "https://www.marutisuzuki.com/corporate/investors",
      results: "https://www.marutisuzuki.com/corporate/investors/company-updates",
      annualReports: "https://www.marutisuzuki.com/corporate/investors/company-updates",
      announcements: "https://www.marutisuzuki.com/corporate/investors/events",
    },
  },
  {
    name: "Wipro Limited",
    symbol: "WIPRO",
    sector: "IT services",
    about:
      "Provides IT services, consulting and business process services to companies worldwide. Its shares also trade in New York.",
    similar: ["Tata Consultancy Services Limited", "Infosys Limited", "HCL Technologies Limited", "Tech Mahindra Limited"],
    aliases: [],
    links: {
      investorHome: "https://www.wipro.com/investors/",
      results: "https://www.wipro.com/investors/quarterly-results/",
      annualReports: "https://www.wipro.com/investors/annual-reports/",
      announcements: "https://www.wipro.com/investors/disclosures-under-regulation-46-of-the-lodr/",
      shareholding: "https://www.wipro.com/investors/shareholding-pattern/",
    },
  },
  {
    name: "NTPC Limited",
    symbol: "NTPC",
    sector: "Power",
    about:
      "Generates electricity, mainly from coal, and is adding solar and wind capacity. The Government of India is its majority owner.",
    similar: ["Power Grid Corporation of India Limited", "NHPC Limited", "Adani Power Limited", "JSW Energy Limited"],
    aliases: [],
    links: {
      investorHome: "https://ntpc.co.in/investors",
      results: "https://ntpc.co.in/investors/financial-performance/financial-results",
      annualReports: "https://ntpc.co.in/investors/financial-performance/annual-reports",
      announcements: "https://ntpc.co.in/investors/disclosures-announcements/corporate-announcements",
      shareholding: "https://ntpc.co.in/investors/shareholding-pattern",
    },
  },
  {
    name: "Power Grid Corporation of India Limited",
    symbol: "POWERGRID",
    sector: "Power transmission",
    about:
      "Builds and runs the high-voltage lines that carry electricity between states. The Government of India is its majority owner.",
    similar: ["NTPC Limited", "Adani Energy Solutions Limited", "NHPC Limited"],
    aliases: ["Power Grid"],
    links: {
      investorHome: "https://www.powergrid.in/en/investor-relation",
      results: "https://www.powergrid.in/en/annual-quarterly-results",
      annualReports: "https://www.powergrid.in/en/annual-reports",
      presentations: "https://www.powergrid.in/en/financials-presentations",
    },
  },
  {
    name: "Oil and Natural Gas Corporation Limited",
    symbol: "ONGC",
    sector: "Oil and gas",
    about:
      "Explores for and produces crude oil and natural gas, on land and offshore. The Government of India is its majority owner.",
    similar: ["Oil India Limited", "Reliance Industries Limited", "GAIL (India) Limited", "Indian Oil Corporation Limited"],
    aliases: [],
    links: {
      investorHome: "https://ongcindia.com/web/eng/investors",
      annualReports: "https://ongcindia.com/web/eng/investors/annual-reports",
      presentations: "https://ongcindia.com/web/eng/investors/analyst-presentation",
      shareholding: "https://ongcindia.com/web/eng/investors/shareholding-pattern",
    },
  },
  {
    name: "Tech Mahindra Limited",
    symbol: "TECHM",
    sector: "IT services",
    about:
      "Provides IT services and consulting, with a large base of telecom clients. It is part of the Mahindra group.",
    similar: ["Tata Consultancy Services Limited", "Infosys Limited", "HCL Technologies Limited", "Wipro Limited"],
    aliases: [],
    links: {
      investorHome: "https://www.techmahindra.com/investors/",
      results: "https://www.techmahindra.com/investors/quarterly-earnings/",
      annualReports: "https://www.techmahindra.com/investors/annual-reports-filings/",
    },
  },
  {
    name: "Hero MotoCorp Limited",
    symbol: "HEROMOTOCO",
    sector: "Automobiles",
    about:
      "Makes motorcycles and scooters for India and export markets.",
    similar: ["Bajaj Auto Limited", "TVS Motor Company Limited", "Eicher Motors Limited"],
    aliases: [],
    links: {
      investorHome: "https://www.heromotocorp.com/en-in/company/investors/investor-relations.html",
      results: "https://www.heromotocorp.com/en-in/company/investors/annual-report.html?key1=quarterly-results",
      annualReports: "https://www.heromotocorp.com/en-in/company/investors/annual-report.html?key1=annual-reports",
      presentations: "https://www.heromotocorp.com/en-in/company/investors/annual-report.html?key1=presentations",
      announcements: "https://www.heromotocorp.com/en-in/company/investors/investor-relations/filings-and-reports.html?key1=announcements-and-disclosures",
    },
  },
  {
    name: "Eicher Motors Limited",
    symbol: "EICHERMOT",
    sector: "Automobiles",
    about:
      "Makes Royal Enfield motorcycles. It also makes trucks and buses through a joint venture with the Volvo Group.",
    similar: ["Hero MotoCorp Limited", "Bajaj Auto Limited", "TVS Motor Company Limited", "Ashok Leyland Limited"],
    aliases: [],
    links: {
      investorHome: "https://www.eicher.in/investors",
      results: "https://www.eicher.in/investors-overview/financial_and_reports/quarterly-results",
      annualReports: "https://www.eicher.in/investors-overview/financial_and_reports/annual-reports",
      announcements: "https://www.eicher.in/investors-overview/disclosures-under-regulation-46",
      shareholding: "https://www.eicher.in/investors-overview/shareholder_s_information/shareholding-pattern",
    },
  },
  {
    name: "Adani Enterprises Limited",
    symbol: "ADANIENT",
    sector: "Diversified",
    about:
      "The Adani group’s flagship company, with businesses in airports, new energy, mining services and roads.",
    similar: ["Adani Ports and Special Economic Zone Limited", "Adani Green Energy Limited", "Adani Power Limited"],
    aliases: [],
    links: {
      investorHome: "https://www.adanienterprises.com/investors",
      results: "https://www.adanienterprises.com/investors/investor-downloads",
      annualReports: "https://www.adanienterprises.com/investors/investor-downloads",
      announcements: "https://www.adanienterprises.com/investors/corporate-governance-and-statutory-disclosures",
      shareholding: "https://www.adanienterprises.com/investors/corporate-governance-and-statutory-disclosures",
    },
  },
  {
    name: "Adani Ports and Special Economic Zone Limited",
    symbol: "ADANIPORTS",
    sector: "Ports and logistics",
    about:
      "Runs commercial ports in India and overseas, including Mundra in Gujarat, along with logistics and marine services.",
    similar: ["JSW Infrastructure Limited", "Container Corporation of India Limited", "Adani Enterprises Limited"],
    aliases: ["Adani Ports"],
    links: {
      investorHome: "https://www.adaniports.com/Investors",
      results: "https://www.adaniports.com/Investors/Investor-Downloads",
      annualReports: "https://www.adaniports.com/Investors/Investor-Downloads",
      announcements: "https://www.adaniports.com/investors/corporate-governance/corporate-announcement",
    },
  },
  {
    name: "Dr. Reddy’s Laboratories Limited",
    symbol: "DRREDDY",
    sector: "Pharmaceuticals",
    about:
      "Develops and makes generic and branded medicines and drug ingredients, sold in North America, India, Europe and emerging markets. Its shares also trade in New York.",
    similar: ["Sun Pharmaceutical Industries Limited", "Cipla Limited", "Lupin Limited", "Aurobindo Pharma Limited"],
    aliases: ["Dr Reddys"],
    links: {
      secReports: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1135951&type=6-K",
      secAnnual: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=1135951&type=20-F",
    },
  },
];
