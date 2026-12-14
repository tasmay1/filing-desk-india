// Dry run of the Gemini extraction assistant. No database, no quota reservation,
// no record is written. Usage:
//   node scripts/ai-dry-run.mjs --kind filing|ipo --text <file> [--response <file>]
// With --response the saved Gemini JSON reply is validated offline (no network, no key).
// Without it the live API is called once, which needs AI_ENABLED=true,
// GEMINI_FREE_PROJECT_CONFIRMED=true and GEMINI_API_KEY in the environment.
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { extractors, prepareSource, toEditorRecord } from "../apps/web/lib/extract.ts";
import { generate, geminiConfig } from "../apps/web/lib/gemini.ts";

const { values } = parseArgs({
  options: {
    kind: { type: "string" },
    text: { type: "string" },
    response: { type: "string" },
    url: { type: "string", default: "https://example.invalid/document.pdf" },
  },
});
const spec = extractors[values.kind];
if (!spec || !values.text) {
  console.error("Usage: node scripts/ai-dry-run.mjs --kind filing|ipo --text <file> [--response <file>]");
  process.exit(2);
}
const source = prepareSource(readFileSync(values.text, "utf8"));
let reply;
if (values.response) {
  reply = { value: JSON.parse(readFileSync(values.response, "utf8")) };
} else {
  const config = geminiConfig();
  if (!config) {
    console.error("Live dry run needs AI_ENABLED, GEMINI_FREE_PROJECT_CONFIRMED and GEMINI_API_KEY.");
    process.exit(2);
  }
  reply = await generate(config, {
    system: spec.system,
    input: { source_text: source, source_url: values.url },
    schema: spec.schema,
    maxOutputTokens: spec.maxOutputTokens,
    timeoutMs: 45000,
  });
}
try {
  const draft = spec.validate(reply.value, source);
  const record = toEditorRecord(values.kind, draft, {
    source_id: "00000000-0000-4000-8000-000000000000",
    source_url: values.url,
  });
  console.log(JSON.stringify({ dry_run: true, accepted: true, tokens: { input: reply.input_tokens, output: reply.output_tokens }, record }, null, 2));
} catch (e) {
  console.log(JSON.stringify({ dry_run: true, accepted: false, code: e.message, reply: reply.value }, null, 2));
  process.exit(1);
}
