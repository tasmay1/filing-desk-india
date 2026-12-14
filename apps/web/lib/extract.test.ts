import test from "node:test";
import assert from "node:assert/strict";
import {
  possibleDuplicates,
  prepareSource,
  slugify,
  toEditorRecord,
  validateFiling,
  validateIpo,
} from "./extract.ts";
import { geminiConfig, generate, parseResponse } from "./gemini.ts";

// Fictional test text. Not a real issuer or filing.
const filingText = prepareSource(
  "Example Engineering Limited (Symbol: EXENG) informs the exchange that the Board of Directors at its meeting held on December 10, 2026 approved an interim dividend of Rs 4.50 per equity share of face value Rs 10 each for the financial year 2026-27. The record date for the purpose of the interim dividend is December 20, 2026. The dividend will be paid within 30 days of declaration to eligible shareholders.",
);
const filingReply = () => ({
  company_name: "Example Engineering Limited",
  symbol: "EXENG",
  category: "dividend",
  title: "Example Engineering declares interim dividend of Rs 4.50 per share",
  summary:
    "The board of Example Engineering Limited approved an interim dividend of Rs 4.50 per equity share of face value Rs 10 for 2026-27. The record date is December 20, 2026, and payment is due within 30 days of declaration to eligible shareholders.",
  figures: [
    {
      label: "Interim dividend per share",
      value: "Rs 4.50",
      excerpt: "approved an interim dividend of Rs 4.50 per equity share",
    },
  ],
  excerpt:
    "the Board of Directors at its meeting held on December 10, 2026 approved an interim dividend",
});

test("filing extraction keeps only facts backed by verbatim excerpts", () => {
  const draft = validateFiling(filingReply(), filingText);
  assert.equal(draft.category, "dividend");
  assert.equal(draft.symbol, "EXENG");
  assert.equal(draft.document_references.length, 2);
  const record = toEditorRecord("filing", draft, {
    source_id: "00000000-0000-4000-8000-000000000001",
    source_url: "https://example.invalid/filing.pdf",
  });
  assert.equal(record.document_url, "https://example.invalid/filing.pdf");
  assert.ok(!("verified_at" in record) && !("announced_at" in record));
});

test("filing extraction rejects invented numbers, excerpts, companies and advice", () => {
  const cases: [string, (r: ReturnType<typeof filingReply>) => void][] = [
    ["INVALID_FILING", (r) => (r.company_name = "Other Industries Limited")],
    ["INVALID_FILING", (r) => (r.excerpt = "the board approved a final dividend")],
    ["INVALID_FILING", (r) => (r.category = "invented")],
    ["INVALID_FILING", (r) => (r.symbol = "OTHER")],
    ["UNSUPPORTED_FIGURE", (r) => (r.figures[0].value = "Rs 5.00")],
    ["UNSUPPORTED_CLAIM", (r) => (r.summary = r.summary.replace("30 days", "45 days"))],
    ["UNSUPPORTED_CLAIM", (r) => (r.summary += " Investors should buy before the record date.")],
    ["SUMMARY_LENGTH", (r) => (r.summary = "Interim dividend of Rs 4.50 approved.")],
  ];
  for (const [code, mutate] of cases) {
    const r = filingReply();
    mutate(r);
    assert.throws(() => validateFiling(r, filingText), { message: code }, code);
  }
});

const rhpText = prepareSource(
  "[page 1] RED HERRING PROSPECTUS. EXAMPLE FOODS LIMITED. Initial public offer of equity shares. Fresh issue of up to ₹ 250.00 crore and an offer for sale of up to 1,200,000 equity shares. [page 2] BID/OFFER OPENS ON: Tuesday, January 12, 2027. BID/OFFER CLOSES ON: Thursday, January 14, 2027. Price band: ₹ 140 to ₹ 148 per equity share. Bids can be made for a minimum of 100 equity shares and in multiples of 100 equity shares thereafter. Registrar to the offer: Example Registry Services Private Limited. [page 40] Our business depends on a limited number of suppliers for raw milk, and disruption could affect operations. We have an established distribution network across 12 states.",
);
const ipoReply = () => ({
  company_name: "Example Foods Limited",
  segment: "mainboard",
  document: "RHP",
  fields: [
    { key: "open_date", value: "2027-01-12", unit: "none", excerpt: "BID/OFFER OPENS ON: Tuesday, January 12, 2027", page: 2 },
    { key: "close_date", value: "2027-01-14", unit: "none", excerpt: "BID/OFFER CLOSES ON: Thursday, January 14, 2027", page: 2 },
    { key: "price_low", value: "140", unit: "rupees", excerpt: "Price band: ₹ 140 to ₹ 148 per equity share", page: 2 },
    { key: "price_high", value: "148", unit: "rupees", excerpt: "Price band: ₹ 140 to ₹ 148 per equity share", page: 2 },
    { key: "lot_size", value: "100", unit: "none", excerpt: "Bids can be made for a minimum of 100 equity shares", page: 2 },
    { key: "fresh_issue_rupees", value: "250.00", unit: "crore", excerpt: "Fresh issue of up to ₹ 250.00 crore", page: 1 },
    { key: "registrar", value: "Example Registry Services Private Limited", unit: "none", excerpt: "Registrar to the offer: Example Registry Services Private Limited", page: 2 },
  ],
  risks: [
    { text: "Depends on a few raw milk suppliers.", excerpt: "Our business depends on a limited number of suppliers for raw milk", page: 40 },
  ],
  strengths: [
    { text: "Distribution network across 12 states.", excerpt: "We have an established distribution network across 12 states", page: 40 },
  ],
});

test("IPO extraction converts printed units and keeps page references", () => {
  const draft = validateIpo(ipoReply(), rhpText);
  assert.equal(draft.values.fresh_issue_rupees, 2_500_000_000);
  assert.equal(draft.values.open_date, "2027-01-12");
  assert.equal(draft.values.price_high, 148);
  assert.equal(draft.document_references.find((r) => r.topic === "open_date")?.page, 2);
  const record = toEditorRecord("ipo", draft, {
    source_id: "00000000-0000-4000-8000-000000000001",
    source_url: "https://example.invalid/rhp.pdf",
  });
  assert.equal(record.slug, "example-foods-limited");
  assert.equal(record.rhp_url, "https://example.invalid/rhp.pdf");
  assert.equal(record.schedule_tentative, true);
  assert.ok(!("verified_at" in record) && !("minimum_lots" in record));
});

test("IPO extraction rejects unsupported dates, amounts and claims", () => {
  type Reply = ReturnType<typeof ipoReply>;
  const cases: [string, (r: Reply) => void][] = [
    ["UNSUPPORTED_FIELD", (r) => (r.fields[0].value = "2027-01-13")],
    ["UNSUPPORTED_FIELD", (r) => (r.fields[0].value = "2027-02-12")],
    ["UNSUPPORTED_FIELD", (r) => (r.fields[2].value = "145")],
    ["UNSUPPORTED_FIELD", (r) => (r.fields[5].unit = "none")],
    ["UNSUPPORTED_FIELD", (r) => (r.fields[4].excerpt = "minimum of 200 equity shares")],
    ["UNSUPPORTED_FIELD", (r) => r.fields.push({ ...r.fields[0] })],
    ["UNSUPPORTED_FIELD", (r) => ([r.fields[2].value, r.fields[3].value] = ["148", "140"])],
    ["UNSUPPORTED_CLAIM", (r) => (r.strengths[0].text = "Distribution across 15 states.")],
    ["UNSUPPORTED_CLAIM", (r) => (r.risks[0].text = "Strong listing gain expected.")],
    ["INVALID_IPO", (r) => (r.company_name = "Another Foods Limited")],
  ];
  for (const [code, mutate] of cases) {
    const r = ipoReply();
    mutate(r);
    assert.throws(() => validateIpo(r, rhpText), { message: code }, code);
  }
});

test("source text bounds and helpers", () => {
  assert.throws(() => prepareSource("too short"), { message: "SOURCE_TOO_SHORT" });
  assert.throws(() => prepareSource("word ".repeat(7000)), { message: "SOURCE_TOO_LONG" });
  assert.equal(slugify("Ä Example & Co. Ltd."), "a-example-co-ltd");
  const dupes = possibleDuplicates("Example Engineering declares interim dividend", [
    { id: "1", title: "Example Engineering declares interim dividend for FY27" },
    { id: "2", title: "Unrelated board meeting outcome" },
  ]);
  assert.deepEqual(dupes.map((d) => d.id), ["1"]);
});

test("Gemini config requires every switch and an allowed model", () => {
  const env = {
    AI_ENABLED: "true",
    GEMINI_FREE_PROJECT_CONFIRMED: "true",
    GEMINI_API_KEY: "k".repeat(39),
  };
  assert.equal(geminiConfig(env)?.model, "gemini-3.1-flash-lite");
  assert.equal(geminiConfig({ ...env, AI_ENABLED: "false" }), null);
  assert.equal(geminiConfig({ ...env, GEMINI_FREE_PROJECT_CONFIRMED: "false" }), null);
  assert.equal(geminiConfig({ ...env, GEMINI_API_KEY: "" }), null);
  assert.equal(geminiConfig({ ...env, GEMINI_MODEL: "gemini-3.5-pro" }), null);
});

test("Gemini client sends the key in a header and parses structured output", async () => {
  let seen: { url: string; init: RequestInit } | undefined;
  const fetcher = (async (url: string, init: RequestInit) => {
    seen = { url, init };
    return Response.json({
      candidates: [{ finishReason: "STOP", content: { parts: [{ text: '{"a":1}' }] } }],
      usageMetadata: { promptTokenCount: 10, candidatesTokenCount: 3 },
    });
  }) as unknown as typeof fetch;
  const out = await generate(
    { key: "k".repeat(39), model: "gemini-3.1-flash-lite" },
    { system: "s", input: { x: 1 }, schema: {}, maxOutputTokens: 10 },
    fetcher,
  );
  assert.deepEqual(out, { value: { a: 1 }, input_tokens: 10, output_tokens: 3 });
  assert.ok(!seen!.url.includes("key="));
  assert.equal((seen!.init.headers as Record<string, string>)["x-goog-api-key"], "k".repeat(39));
  const limited = (async () => new Response("", { status: 429 })) as unknown as typeof fetch;
  await assert.rejects(
    generate({ key: "k".repeat(39), model: "gemini-3.1-flash-lite" }, { system: "s", input: {}, schema: {}, maxOutputTokens: 1 }, limited),
    { message: "AI_RATE_LIMITED" },
  );
  assert.throws(() => parseResponse({ candidates: [{ finishReason: "MAX_TOKENS" }] }), { message: "INVALID_AI_RESPONSE" });
  assert.throws(
    () => parseResponse({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: "not json" }] } }] }),
    { message: "INVALID_AI_RESPONSE" },
  );
});
