import type { Desk, DocumentReference, Filing, Ipo } from "@filing-desk/shared";
export type Passage = {
  kind: "Glossary" | "Prospectuses" | "Filings" | "News" | "Calendar";
  title: string;
  text: string;
  url: string;
  citation: string;
  company?: string;
  metric?: DocumentReference["metric"];
};
export function references(record: Ipo | Filing): Passage[] {
  if (!record.verified_at || !record.source) return [];
  const list: Passage[] = [];
  for (const ref of record.document_references ?? []) {
    const url =
      "document_url" in record
        ? ref?.document === "filing" && record.document_url
        : ref?.document === "RHP"
          ? record.rhp_url
          : ref?.document === "DRHP"
            ? record.drhp_url
            : null;
    if (
      !url ||
      !url.startsWith("https://") ||
      !Number.isSafeInteger(ref.page) ||
      ref.page <= 0 ||
      typeof ref.topic !== "string" ||
      typeof ref.excerpt !== "string"
    )
      continue;
    list.push({
      kind: "document_url" in record ? "Filings" : "Prospectuses",
      title: record.company_name + " · " + ref.topic,
      text: ref.excerpt,
      url: url.split("#")[0] + "#page=" + ref.page,
      citation: record.source.name + " · " + ref.document + " p. " + ref.page,
      company: record.company_name,
      metric: ref.metric,
    });
  }
  return list;
}
const glossary: Passage[] = [
  {
    kind: "Glossary",
    title: "Consumer Price Index (CPI)",
    text: "CPI tracks how the prices urban consumers pay for a basket of goods and services change over time. The US CPI release measures consumer inflation in the United States. It does not measure Indian inflation.",
    url: "https://www.bls.gov/cpi/",
    citation: "US Bureau of Labor Statistics",
  },
  {
    kind: "Glossary",
    title: "Federal Open Market Committee (FOMC)",
    text: "The FOMC makes US monetary policy decisions, including setting a target range for the federal funds rate. Meeting dates can change. A scheduled meeting alone does not indicate the direction of interest rates.",
    url: "https://www.federalreserve.gov/monetarypolicy/fomc.htm",
    citation: "Federal Reserve Board",
  },
  {
    kind: "Glossary",
    title: "Employment Situation and payrolls",
    text: "The US employment report combines two surveys. The household survey measures the unemployment rate. The establishment survey measures jobs on nonfarm payrolls, hours and earnings.",
    url: "https://www.bls.gov/news.release/empsit.toc.htm",
    citation: "US Bureau of Labor Statistics",
  },
  {
    kind: "Glossary",
    title: "Initial public offering (IPO)",
    text: "An IPO is a company's first public offer of shares. In a fresh issue the company issues shares and receives the proceeds. In an offer for sale (OFS) existing shareholders sell shares and receive those proceeds. Check the offer document for the split.",
    url: "https://www.sebi.gov.in/filings/public-issues.html",
    citation: "SEBI · public issue documents",
  },
  {
    kind: "Glossary",
    title: "Draft and red herring prospectuses (DRHP and RHP)",
    text: "The draft red herring prospectus describes the proposed offer, issuer, risks and financial statements. The red herring prospectus is a later offer document. Check the latest version and any addendum before using dates or financial figures.",
    url: "https://www.sebi.gov.in/filings/public-issues.html",
    citation: "SEBI · public issue documents",
  },
];
export function library(data: Desk): Passage[] {
  const passages = [...glossary];
  if (data.state !== "available") return passages;
  for (const a of data.news)
    if (
      a.source &&
      a.status === "published" &&
      a.verified_at &&
      !a.is_sponsored
    )
      passages.push({
        kind: "News",
        title: a.headline,
        text: [
          a.what_happened || a.summary,
          a.why_it_matters,
          a.correction_note,
        ]
          .filter(Boolean)
          .join(" "),
        url: a.source_url,
        citation: a.source.name,
      });
  for (const i of data.ipos)
    if (i.source && i.verified_at) {
      if (i.description)
        passages.push({
          kind: "Prospectuses",
          title: i.company_name + " · IPO",
          text: [i.description, i.purpose, ...i.risks.slice(0, 2)]
            .filter(Boolean)
            .join(" "),
          url: i.source_url,
          citation: i.source.name,
        });
      passages.push(...references(i));
    }
  for (const f of data.filings)
    if (f.source && f.verified_at) {
      passages.push({
        kind: "Filings",
        title: f.company_name + " · " + f.title,
        text: f.summary,
        url: f.document_url,
        citation: f.source.name,
      });
      passages.push(...references(f));
    }
  for (const e of data.events)
    if (e.source && e.verified_at)
      passages.push({
        kind: "Calendar",
        title: e.title,
        text:
          new Intl.DateTimeFormat("en-IN", {
            dateStyle: "long",
            timeZone: "Asia/Kolkata",
            ...(!e.all_day ? { timeStyle: "short" as const } : {}),
          }).format(new Date(e.starts_at)) +
          (e.all_day ? " · date only" : " IST"),
        citation: e.source.name,
        url: e.source_url,
      });
  return passages.filter((p) => /^https:\/\//.test(p.url)).slice(0, 1000);
}
export function queryLibrary(data: Passage[], question: string, kind: string) {
  if (
    /\b(buy|sell|hold|apply|avoid|target price|price target|recommend\w*|advice|gmp|should i|best stock)\b/i.test(
      question,
    )
  )
    return null;
  const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const keywords = [
    ...new Set(
      words(question).filter(
        (w) =>
          w.length > 1 &&
          !/^(how|to|from|tell|me|about|for|it|what|when|why|is|the|are|of|in|explain|summarize|does|and|do|was|report|on|an)$/.test(
            w,
          ),
      ),
    ),
  ];
  return data
    .filter((p) => kind === "All" || p.kind === kind)
    .map((p) => {
      const title = new Set(words(p.title)),
        body = new Set(words(p.text));
      const score = keywords.reduce(
        (n, w) => n + (title.has(w) ? 4 : body.has(w) ? 1 : 0),
        0,
      );
      return { p, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((row) => row.p);
}
export function comparisons(data: Passage[]) {
  const groups = new Map<string, Passage[]>();
  for (const p of data) {
    const m = p.metric;
    if (
      !p.company ||
      !m ||
      ![m.name, m.unit, m.period, m.basis, m.value].every(
        (v) => typeof v === "string" && v.trim(),
      )
    )
      continue;
    const key = JSON.stringify([m.name, m.unit, m.period, m.basis]);
    groups.set(key, [...(groups.get(key) ?? []), p]);
  }
  return [...groups.values()].filter(
    (rows) => new Set(rows.map((p) => p.company)).size > 1,
  );
}
