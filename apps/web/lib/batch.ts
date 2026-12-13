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
    let field = "record";
    try {
      if (!r) throw Error("Record must be an object");
      field = "type";
      if (!Object.hasOwn(fields, r.type)) throw Error("Unknown record type");
      field = "verified";
      if (r.verified !== true) throw Error("Evidence flag must be true");
      const allowed = new Set([
        ...shared,
        ...fields[r.type as keyof typeof fields],
      ]);
      const unexpected = Object.keys(r).find((key) => !allowed.has(key));
      if (unexpected) {
        field = unexpected;
        throw Error("Unexpected field");
      }
      field = "title";
      text(r.title);
      field = "checkedAt";
      time(r.checkedAt);
      field = "source";
      if (!/^[a-z0-9_-]+$/.test(text(r.source, 80))) throw Error("Source");
      field = "url";
      const url = link(r.url);
      if (
        r.source === "pib" &&
        !/^\d+$/.test(url.searchParams.get("PRID") ?? "")
      )
        throw Error("Release");
      if (r.type === "event" || r.type === "news") {
        field = "date";
        day(r.date);
      }
      if (r.type === "filing" || r.type === "news") {
        field = "category";
        text(r.category, 80);
        if (
          r.type === "news" &&
          !/^[a-z][a-z0-9_-]{1,79}$/.test(r.category)
        )
          throw Error("Category must use 2–80 lowercase letters, digits, hyphens or underscores and start with a letter");
        field = "summary";
        text(r.summary, 2000);
      }
      if (r.type === "news") {
        field = "impact";
        text(r.impact, 3000);
        if (r.detail != null) {
          field = "detail";
          text(r.detail, 3000);
        }
      }
      if (r.type === "filing") {
        field = "company";
        text(r.company);
        field = "announcedAt";
        time(r.announcedAt);
        if (Date.parse(r.announcedAt) > Date.parse(r.checkedAt))
          throw Error("Evidence");
      }
      for (const key of ["company", "sector", "symbol"])
        if (r[key] != null) {
          field = key;
          text(r[key]);
        }
      if (r.type === "event") {
        field = "key";
        if (!/^[a-z0-9_-]+$/.test(text(r.key, 160)))
          throw Error("Schedule");
        field = "region";
        if (!["india", "international"].includes(r.region))
          throw Error("Schedule");
        field = "importance";
        if (!["high", "medium", "low"].includes(r.importance ?? "medium"))
          throw Error("Schedule");
        field = "time";
        if (
          r.time != null &&
          !/^([01]\d|2[0-3]):[0-5]\d$/.test(text(r.time, 5))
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
    } catch (e) {
      throw Error(
        `Record ${pos + 1}, field ${field}: ${e instanceof Error ? e.message : "Invalid value"}`,
      );
    }
  }
  return { rows, duplicates: rows.length - seen.size };
}
