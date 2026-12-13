import { createHash } from "node:crypto";
const shared = ["type", "source", "url", "title", "verified", "checkedAt"];
const fields = {
  news: ["summary", "date", "category", "impact", "detail", "company"],
  event: ["key", "region", "date", "time", "importance"],
  filing: ["company", "symbol", "sector", "category", "summary", "announcedAt"],
  ipo: [
    "slug",
    "rhp",
    "references",
    "description",
    "open",
    "close",
    "registrar",
    "exchange",
    "segment",
    "tentative",
  ],
};
function text(x: unknown, length = 200) {
  if (
    typeof x !== "string" ||
    !x.trim() ||
    x.length > length ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(x)
  )
    throw Error("Invalid text");
  return x.trim();
}
function day(v: unknown) {
  const d = text(v, 10);
  if (
    !/^\d{4}-\d\d-\d\d$/.test(d) ||
    new Date(d + "T00:00:00Z").toISOString().slice(0, 10) !== d
  )
    throw Error("Date");
  return d;
}
function time(v: unknown) {
  const date = text(v, 20);
  if (
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(date) ||
    new Date(date).toISOString() !== date.slice(0, 19) + ".000Z" ||
    Date.parse(date) > Date.now()
  )
    throw Error("Timestamp");
}
function link(v: unknown) {
  const u = text(v, 2000),
    parsed = new URL(u);
  if (
    parsed.href !== u ||
    parsed.protocol !== "https:" ||
    parsed.port ||
    parsed.username ||
    parsed.password ||
    parsed.hash ||
    u.includes("#")
  )
    throw Error("URL");
  return parsed;
}
export function validateBatch(raw: string) {
  if (Buffer.byteLength(raw) > 750000) throw Error("Maximum 750 KB");
  const rows = JSON.parse(raw);
  if (!Array.isArray(rows) || !rows.length || rows.length > 500)
    throw Error("Use a JSON array of 1–500 records");
  const seen = new Map<string, string>();
  for (const [pos, r] of rows.entries()) {
    try {
      if (!r || !Object.hasOwn(fields, r.type) || r.verified !== true)
        throw Error("Evidence");
      const allowed = new Set([
        ...shared,
        ...fields[r.type as keyof typeof fields],
      ]);
      if (Object.keys(r).some((key) => !allowed.has(key))) throw Error("Field");
      text(r.title);
      time(r.checkedAt);
      if (!/^[a-z0-9_-]+$/.test(text(r.source, 80))) throw Error("Source");
      const url = link(r.url);
      if (
        r.source === "pib" &&
        !/^\d+$/.test(url.searchParams.get("PRID") ?? "")
      )
        throw Error("Release");
      if (r.type === "event" || r.type === "news") day(r.date);
      if (r.type === "filing" || r.type === "news") {
        text(r.category, 80);
        text(r.summary, 2000);
      }
      if (r.type === "news") {
        text(r.impact, 3000);
        if (r.detail != null) text(r.detail, 3000);
      }
      if (r.type === "filing") {
        text(r.company);
        time(r.announcedAt);
        if (Date.parse(r.announcedAt) > Date.parse(r.checkedAt))
          throw Error("Evidence");
      }
      for (const key of ["company", "sector", "symbol"])
        if (r[key] != null) text(r[key]);
      if (r.type === "event") {
        if (
          !/^[a-z0-9_-]+$/.test(text(r.key, 160)) ||
          !["india", "international"].includes(r.region) ||
          !["high", "medium", "low"].includes(r.importance ?? "medium") ||
          (r.time != null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(text(r.time, 5)))
        )
          throw Error("Schedule");
      }
      if (r.type === "ipo") {
        if (
          r.source !== "issues" ||
          link(r.rhp).hostname !== "www.sebi.gov.in" ||
          !r.rhp.toLowerCase().endsWith(".pdf") ||
          day(r.open) > day(r.close) ||
          !["sme", "mainboard"].includes(r.segment) ||
          !Array.isArray(r.references) ||
          !r.references.length ||
          r.references.length > 80 ||
          typeof r.tentative !== "boolean" ||
          !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(text(r.slug, 180))
        )
          throw Error("Prospectus");
        text(r.description, 2000);
        text(r.registrar);
        text(r.exchange);
        for (const ref of r.references) {
          if (
            !Number.isInteger(ref.page) ||
            ref.page < 1 ||
            ref.page > 10000 ||
            Object.keys(ref).some(
              (k) => !["page", "topic", "excerpt", "document"].includes(k),
            ) ||
            (ref.document && ref.document !== "RHP")
          )
            throw Error("Citation");
          text(ref.topic, 120);
          text(ref.excerpt, 1400);
        }
      }
      const id = JSON.stringify([
        r.type,
        r.source,
        r.type === "event"
          ? r.key
          : r.type === "ipo"
            ? r.rhp
            : r.source === "pib"
              ? url.searchParams.get("PRID")
              : url.href,
      ]);
      const digest = createHash("sha256")
        .update(JSON.stringify(r))
        .digest("hex");
      if (seen.has(id) && seen.get(id) !== digest) throw Error("Conflict");
      seen.set(id, digest);
    } catch {
      throw Error(
        "Record " +
          (pos + 1) +
          " failed schema, verification or duplicate checks",
      );
    }
  }
  return { rows, duplicates: rows.length - seen.size };
}
