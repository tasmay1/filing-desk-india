export type Field = {
  key: string;
  name: string;
  type:
    | "text"
    | "textarea"
    | "url"
    | "date"
    | "datetime-local"
    | "number"
    | "select"
    | "checkbox"
    | "json";
  required?: boolean;
  options?: string[];
};
const field = (
  key: string,
  name: string,
  type: Field["type"] = "text",
  required = false,
): Field => ({ key, name, type, required });
const source = field("source_id", "Source ID", "text", true);
export const resources: Record<
  string,
  { name: string; table: string; fields: Field[] }
> = {
  news: {
    name: "Newsroom",
    table: "articles",
    fields: [
      field("headline", "Headline", "text", true),
      field("slug", "URL slug", "text", true),
      field("summary", "Original summary", "textarea", true),
      field("category", "Category key", "text", true),
      source,
      field("source_url", "Original announcement URL", "url", true),
      field(
        "source_day",
        "Official release date (when time is unknown)",
        "date",
      ),
      field("dedupe_key", "Unique source reference", "text", true),
      field("what_happened", "What happened", "textarea"),
      field("why_it_matters", "Why it matters", "textarea"),
      field("companies", "Companies (JSON array)", "json"),
      field("sectors", "Sectors (JSON array)", "json"),
      field(
        "important_numbers",
        "Important numbers (JSON array of label/value objects)",
        "json",
      ),
      {
        key: "status",
        name: "Editorial status",
        type: "select",
        options: ["draft", "in_review", "published", "retracted"],
      },
      {
        key: "importance",
        name: "Importance",
        type: "select",
        options: ["medium", "high", "low"],
      },
      field(
        "source_published_at",
        "Original publication time (UTC)",
        "datetime-local",
      ),
      field("verified_at", "Editor verification time (UTC)", "datetime-local"),
      field("published_at", "Publication time (UTC)", "datetime-local"),
      field("is_breaking", "Breaking news", "checkbox"),
      field("is_sponsored", "Sponsored", "checkbox"),
      field("sponsor_disclosure", "Sponsor disclosure"),
      field("correction_note", "Correction or retraction note", "textarea"),
    ],
  },
  ipos: {
    name: "IPO management",
    table: "ipos",
    fields: [
      field("company_name", "Company name", "text", true),
      field("slug", "URL slug", "text", true),
      source,
      field("source_url", "Original source URL", "url", true),
      {
        key: "segment",
        name: "Segment",
        type: "select",
        options: ["mainboard", "sme"],
      },
      {
        key: "status",
        name: "Issue status",
        type: "select",
        options: [
          "upcoming",
          "open",
          "closed",
          "allotment_awaited",
          "allotted",
          "listing_upcoming",
          "listed",
        ],
      },
      field("description", "Business overview", "textarea"),
      field("exchange", "Exchange"),
      field("schedule_tentative", "Tentative schedule · hold automatic transitions", "checkbox"),
      field("open_date", "Opening date", "date"),
      field("close_date", "Closing date", "date"),
      field("allotment_date", "Allotment date", "date"),
      field("listing_date", "Listing date", "date"),
      ...[
        "price_low",
        "price_high",
        "lot_size",
        "issue_size_rupees",
        "fresh_issue_rupees",
        "offer_for_sale_rupees",
      ].map((k) => field(k, k.replaceAll("_", " "), "number")),
      field("promoters", "Promoters (JSON array)", "json"),
      field("lead_managers", "Lead managers (JSON array)", "json"),
      field("registrar", "Registrar"),
      field(
        "minimum_lots",
        "Minimum application lots from the prospectus",
        "number",
      ),
      field("purpose", "Use of proceeds", "textarea"),
      field(
        "document_references",
        "Page references (JSON array with document, page, topic and excerpt)",
        "json",
      ),
      field("rhp_url", "RHP URL", "url"),
      field("drhp_url", "DRHP URL", "url"),
      field("official_allotment_url", "Official allotment URL", "url"),
      field(
        "financials",
        "Financial history, ratios and peer comparison (JSON object)",
        "json",
      ),
      field("strengths", "Strengths (JSON array)", "json"),
      field("risks", "Risks (JSON array)", "json"),
      field("verified_at", "Verified (UTC)", "datetime-local"),
    ],
  },
  filings: {
    name: "Corporate disclosures",
    table: "filings",
    fields: [
      field("company_name", "Company name", "text", true),
      field("symbol", "Exchange symbol"),
      field("sector", "Sector"),
      field("category", "Category key", "text", true),
      field("title", "Title", "text", true),
      field("summary", "Original summary", "textarea", true),
      source,
      field(
        "document_references",
        "Page references (JSON array with document, page, topic and excerpt)",
        "json",
      ),
      field("document_url", "Original document URL", "url", true),
      field("dedupe_key", "Unique source reference", "text", true),
      field("announced_at", "Announced (UTC)", "datetime-local", true),
      field("verified_at", "Verified (UTC)", "datetime-local"),
    ],
  },
  calendar: {
    name: "Calendar management",
    table: "calendar_events",
    fields: [
      field("title", "Event title", "text", true),
      field("category", "Category key", "text", true),
      source,
      field("source_url", "Source URL", "url", true),
      field("source_event_key", "Unique source event reference", "text", true),
      {
        key: "region",
        name: "Region",
        type: "select",
        options: ["india", "international"],
      },
      {
        key: "importance",
        name: "Importance",
        type: "select",
        options: ["low", "medium", "high"],
      },
      field("all_day", "Date only (Indian calendar date)", "checkbox"),
      field("starts_at", "Starts (UTC)", "datetime-local", true),
      field("ends_at", "Ends (UTC)", "datetime-local"),
      field("previous_value", "Previous"),
      field("consensus_value", "Consensus"),
      field("actual_value", "Actual"),
      field("verified_at", "Verified (UTC)", "datetime-local"),
    ],
  },
  subscriptions: {
    name: "Subscription observations",
    table: "ipo_subscriptions",
    fields: [
      field("ipo_id", "IPO record ID", "text", true),
      source,
      field("source_url", "Original source URL", "url", true),
      field("observed_at", "Observed (UTC)", "datetime-local", true),
      field("verified_at", "Verified (UTC)", "datetime-local"),
      ...["retail", "qib", "nii", "small_hni", "big_hni", "employee", "shareholder", "total"].map((k) =>
        field(k + "_multiple", k + " multiple", "number"),
      ),
      field("shares_offered", "Shares offered", "number"),
      field("shares_bid", "Shares bid", "number"),
      field("applications", "Applications", "number"),
      field("is_final", "Final figures after bidding closes", "checkbox"),
    ],
  },
  quotes: {
    name: "Market observations",
    table: "market_quotes",
    fields: [
      source,
      field("symbol", "Symbol", "text", true),
      field("display_name", "Instrument name", "text", true),
      field("value", "Observed value", "number", true),
      field("change_percent", "Percentage change", "number"),
      field("currency", "Currency code"),
      {
        key: "frequency",
        name: "Frequency",
        type: "select",
        required: true,
        options: ["delayed", "end_of_day", "real_time"],
      },
      field("observed_at", "Observed (UTC)", "datetime-local", true),
      field("verified_at", "Verified (UTC)", "datetime-local"),
    ],
  },
  sources: {
    name: "Source permissions",
    table: "sources",
    fields: [
      field("name", "Source name", "text", true),
      field("key", "Source key", "text", true),
      field("homepage_url", "Homepage URL", "url", true),
      {
        key: "reliability",
        name: "Reliability",
        type: "select",
        options: ["official", "licensed", "unverified"],
      },
      {
        key: "authorization_status",
        name: "Permission status",
        type: "select",
        options: ["pending", "approved", "denied"],
      },
      field(
        "authorization_reference",
        "Permission or licence reference",
        "textarea",
      ),
      field("authorized_until", "Permission expiry (UTC)", "datetime-local"),
      field(
        "public_display_allowed",
        "Commercial public display permitted",
        "checkbox",
      ),
      field("ai_allowed", "AI processing permitted", "checkbox"),
      field("rights_review_url", "Source terms URL", "url"),
      field("ipo_catalog_rights", "ipos.markets catalog reuse authorization", "textarea"),
      field("ipo_subscription_rights", "ipos.markets subscription display and automation authorization", "textarea"),
      field("ipo_history_rights", "ipos.markets snapshot retention authorization", "textarea"),
      field("ipo_mobile_rights", "ipos.markets mobile and public API redistribution authorization", "textarea"),
      field("ai_reference", "AI permission reference", "textarea"),
      field(
        "min_interval_minutes",
        "Provider minimum interval in minutes (default 15)",
        "number",
      ),
      field("is_enabled", "Source enabled", "checkbox"),
    ],
  },
  jobs: {
    name: "Scheduled data feeds",
    table: "feed_jobs",
    fields: [
      source,
      {
        key: "format",
        name: "Feed format",
        type: "select",
        options: ["json", "rss", "atom", "ics"],
      },
      field("endpoint", "Authorized HTTPS feed URL", "url", true),
      {
        key: "kind",
        name: "Feed type",
        type: "select",
        options: [
          "news",
          "ipos",
          "filings",
          "calendar",
          "subscriptions",
          "quotes",
        ],
      },
      field(
        "interval_minutes",
        "Refresh interval (5–1440 minutes)",
        "number",
        true,
      ),
      field("enabled", "Enable collection", "checkbox"),
    ],
  },
};
export function resource(name: string) {
  return Object.hasOwn(resources, name) ? resources[name] : null;
}
export function parseRecord(type: string, form: FormData) {
  const spec = resource(type);
  if (!spec) throw new Error("Unknown resource.");
  const record: Record<string, unknown> = {};
  for (const f of spec.fields) {
    const value = String(form.get(f.key) ?? "").trim();
    if (f.required && !value) throw new Error(f.name + " is required.");
    if (value.length > 100000) throw new Error("Input is too long.");
    if (f.type === "checkbox") {
      record[f.key] = form.get(f.key) === "on";
      continue;
    }
    if (!value && f.key === "min_interval_minutes") {
      record[f.key] = 15;
      continue;
    }
    if (!value) {
      if (f.type === "json") continue;
      record[f.key] = null;
      continue;
    }
    if (f.key === "source_id" || f.key === "ipo_id") {
      if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value))
        throw new Error("Enter a valid record ID.");
    }
    if (f.type === "url") {
      const u = new URL(value);
      if (u.protocol !== "https:" || u.username || u.password)
        throw new Error("Source URLs must use HTTPS without credentials.");
    }
    if (f.type === "select" && !f.options?.includes(value))
      throw new Error("Choose a valid option.");
    if (f.type === "number") {
      if (type === "quotes") {
        if (!/^-?\d{1,14}(?:\.\d{1,8})?$/.test(value))
          throw new Error(
            "Enter a decimal value with up to eight decimal places.",
          );
        record[f.key] = value;
        continue;
      }
      if (!Number.isFinite(Number(value)) || Number(value) < 0)
        throw new Error("Enter a valid non-negative number.");
      record[f.key] = Number(value);
      continue;
    }
    if (f.type === "datetime-local") {
      const d = new Date(
        /(?:Z|[+-]\d{2}:\d{2})$/.test(value) ? value : value + "Z",
      );
      if (!Number.isFinite(d.getTime())) throw new Error("Invalid UTC time.");
      record[f.key] = d.toISOString();
      continue;
    }
    if (f.type === "json") {
      const parsed: unknown = JSON.parse(value);
      if (
        f.key === "financials"
          ? parsed === null ||
            typeof parsed !== "object" ||
            Array.isArray(parsed)
          : !Array.isArray(parsed)
      )
        throw new Error("Check the required JSON structure.");
      if (Array.isArray(parsed)) {
        if (f.key === "document_references") {
          if (
            parsed.length > 80 ||
            !parsed.every(
              (r) =>
                r &&
                typeof r === "object" &&
                Number.isSafeInteger(r.page) &&
                r.page > 0 &&
                r.page <= 10000 &&
                (type === "ipos"
                  ? ["RHP", "DRHP"].includes(r.document)
                  : r.document === "filing") &&
                [r.topic, r.excerpt].every(
                  (t) => typeof t === "string" && t.trim(),
                ) &&
                r.topic.length <= 120 &&
                r.excerpt.length <= 1400 &&
                (r.metric === undefined ||
                  (r.metric &&
                    Object.keys(r.metric).length === 5 &&
                    [
                      r.metric.name,
                      r.metric.unit,
                      r.metric.period,
                      r.metric.basis,
                      r.metric.value,
                    ].every(
                      (v) =>
                        typeof v === "string" && v.trim() && v.length <= 80,
                    ) &&
                    /^-?\d+(?:\.\d+)?$/.test(r.metric.value))) &&
                Object.keys(r).every((k) =>
                  ["topic", "excerpt", "page", "document", "metric"].includes(
                    k,
                  ),
                ),
            )
          )
            throw new Error(
              "Provide a document, positive page number, short topic and verified excerpt.",
            );
        } else if (f.key === "important_numbers") {
          if (
            !parsed.every(
              (p) =>
                p &&
                typeof p === "object" &&
                typeof p.label === "string" &&
                typeof p.value === "string",
            )
          )
            throw new Error("Important numbers need label and value strings.");
        } else if (!parsed.every((p) => typeof p === "string"))
          throw new Error("Use a JSON array of strings.");
      }
      record[f.key] = parsed;
      continue;
    }
    record[f.key] = value;
  }
  if (type === "ipos" && Array.isArray(record.document_references)) {
    for (const ref of record.document_references)
      if (!record[ref.document === "RHP" ? "rhp_url" : "drhp_url"])
        throw new Error("Every cited prospectus requires its original URL.");
  }
  if (type === "news" && record.status === "published" && !record.published_at)
    record.published_at = new Date().toISOString();
  return record;
}
