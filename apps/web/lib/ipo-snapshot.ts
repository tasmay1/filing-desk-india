export const groups = [
  {
    label: "Open as of 13 December 2026",
    entries: [
      ["Oravel Stays (OYO)", "dec-2026/oravel-stays-limited-rhp_106105.html", "Offer documents"],
      ["Atomberg Technologies", "dec-2026/atomberg-technologies-limited-rhp_91873.html", "Offer documents"],
      ["Social Worth Technologies (Fibe)", "dec-2026/social-worth-technologies-limited-rhp_106126.html", "Offer documents"],
      ["Lalbaba Engineering", "sep-2026/lalbaba-engineering-limited-addendum-to-drhp_105062.html", "Earlier draft addendum"],
      ["Govindah Nutrition", "dec-2026/govindah-nutrition-limited_106135.html", "Offer document"],
    ],
  },
  {
    label: "Upcoming as of 13 December 2026",
    entries: [
      ["Svatantra Microfin", "dec-2026/svatantra-microfin-limited-rhp_106218.html", "Offer documents"],
      ["Sillverton Industries", "dec-2026/sillverton-industries-limited-rhp_106247.html", "Offer documents"],
      ["APPL Containers", "dec-2026/appl-containers-limited-rhp_106220.html", "Offer documents"],
    ],
  },
  {
    label: "Recently closed",
    entries: [
      ["Veritas Finance", "dec-2026/veritas-finance-limited-rhp_106210.html", "Offer document"],
      ["InCred Holdings", "sep-2026/incred-holdings-limited-corrigendum-to-udrhp_104399.html", "Earlier draft corrigendum"],
      ["Mehta Hitech Industries", "dec-2026/mehta-hitech-industries-limited-rhp_82713.html", "Offer documents"],
      ["Gujarat Victory Forgings", "dec-2026/gujarat-victory-forgings-limited-prospectus_106154.html", "Prospectus"],
      ["Aditya Creative Ornaments", "dec-2026/aditya-creative-ornaments-limited_106173.html", "Offer document"],
    ],
  },
  {
    label: "Recent listings",
    entries: [
      ["TMC Transformers (India)", "nov-2026/tmc-transformers-india-limited-rhp_103902.html", "Offer documents"],
      ["Travelstack Tech", "nov-2026/travelstack-tech-limited-rhp_103325.html", "Offer documents"],
      ["Integris Medtech", "dec-2026/integris-medtech-limited-prospectus_106166.html", "Prospectus"],
      ["Encube Ethicals", "dec-2026/encube-ethicals-limited-prospectus_106128.html", "Prospectus"],
    ],
  },
];

export const snapshotDetails: Record<string, [string, string, string, string]> = {
  "Oravel Stays (OYO)": ["11–15 Dec","₹12–13","1,153","18 Dec"],
  "Atomberg Technologies": ["11–15 Dec","₹120–127","118","18 Dec"],
  "Social Worth Technologies (Fibe)": ["10–14 Dec","₹170–179","83","17 Dec"],
  "Lalbaba Engineering": ["10–14 Dec","₹400–422","35","17 Dec"],
  "Govindah Nutrition": ["11–15 Dec","₹169–178","800","18 Dec"],
  "Svatantra Microfin": ["16–18 Dec","—","—","23 Dec"],
  "Sillverton Industries": ["16–18 Dec","—","—","23 Dec"],
  "APPL Containers": ["17–21 Dec","—","—","24 Dec"],
  "Veritas Finance": ["9–11 Dec","₹333–351","42","16 Dec"],
  "InCred Holdings": ["9–11 Dec","₹123–130","115","16 Dec"],
  "Mehta Hitech Industries": ["8–10 Dec","₹225–240","60","15 Dec"],
  "Gujarat Victory Forgings": ["7–9 Dec","₹142–152","98","14 Dec"],
  "Aditya Creative Ornaments": ["9–11 Dec","₹101–106","1,200","16 Dec"],
  "TMC Transformers (India)": ["4–8 Dec","₹611–642","23","11 Dec"],
  "Travelstack Tech": ["4–8 Dec","₹166–175","85","11 Dec"],
  "Integris Medtech": ["4–8 Dec","₹450–473","31","11 Dec"],
  "Encube Ethicals": ["3–7 Dec","₹625–657","22","10 Dec"],
};

export const snapshotSlug = (company: string) => "snapshot-" + company.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "");
export const snapshotHref = (company: string) => "/ipos/" + snapshotSlug(company);
export const snapshotEntries = groups.flatMap(group => group.entries.map(([company, path, type]) => ({
  company, path, type, group: group.label, slug: snapshotSlug(company), details: snapshotDetails[company] ?? ["—", "—", "—", "—"],
})));

const reportedExtras: Record<string, { allotment?: string; issueSize?: string }> = {
  "Oravel Stays (OYO)": { allotment: "16 Dec", issueSize: "₹3,350 cr" },
  "Atomberg Technologies": { allotment: "16 Dec", issueSize: "₹1,329.57 cr" },
  "Social Worth Technologies (Fibe)": { allotment: "15 Dec", issueSize: "₹1,418.39 cr" },
  "Lalbaba Engineering": { allotment: "15 Dec", issueSize: "₹967 cr" },
  "Govindah Nutrition": { issueSize: "₹72 cr" },
};
export type SnapshotEntry = (typeof snapshotEntries)[number];
export const snapshotSegment = (entry: SnapshotEntry) =>
  ["Govindah Nutrition", "Aditya Creative Ornaments"].includes(entry.company) ? "SME" : "Mainboard";
export const snapshotStatus = (entry: SnapshotEntry) =>
  entry.group.startsWith("Open") ? "Open" : entry.group.startsWith("Upcoming") ? "Upcoming" : entry.group.startsWith("Recently") ? "Closed" : "Listed";
export const snapshotExtra = (entry: SnapshotEntry) => reportedExtras[entry.company] ?? {};
export function snapshotCost(entry: SnapshotEntry) {
  const [ , band, shares ] = entry.details;
  const prices = band.replaceAll(",", "").match(/\d+(?:\.\d+)?/g);
  const lot = Number(shares.replaceAll(",", ""));
  if (!prices || !Number.isFinite(lot) || lot <= 0) return "Not confirmed";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(prices.at(-1)) * lot);
}
