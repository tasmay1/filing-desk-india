"use server";
import { createHash } from "node:crypto";
import { account } from "@/lib/auth";
import { generate, geminiConfig } from "@/lib/gemini";
import {
  extractors,
  possibleDuplicates,
  prepareSource,
  toEditorRecord,
  type ExtractKind,
} from "@/lib/extract";

export type AssistState = {
  ok: boolean;
  message: string;
  kind?: ExtractKind;
  record?: Record<string, unknown>;
  duplicates?: { id: string; title: string; score: number }[];
};

const messages: Record<string, string> = {
  SOURCE_TOO_SHORT: "Paste at least 40 words of the original document.",
  SOURCE_TOO_LONG:
    "Paste at most 30,000 characters. Split long offer documents into sections.",
  AI_RATE_LIMITED: "Gemini rate limit reached. Try again later.",
};

// An MFA administrator pastes text from a document they are permitted to use.
// Gemini output is validated against that text and only prefills the editor.
// Nothing is saved here; the editor's own save keeps the record private and unverified.
export async function extractDocument(
  _state: AssistState,
  form: FormData,
): Promise<AssistState> {
  const a = await account();
  if (a.state !== "authenticated" || !a.admin)
    return { ok: false, message: "Administrator access required." };
  const kind = String(form.get("kind")) as ExtractKind,
    source_id = String(form.get("source_id") ?? ""),
    source_url = String(form.get("source_url") ?? "").trim();
  if (!Object.hasOwn(extractors, kind))
    return { ok: false, message: "Choose filing or IPO document." };
  if (!/^[0-9a-f-]{36}$/i.test(source_id))
    return { ok: false, message: "Choose a source with approved AI use." };
  try {
    const u = new URL(source_url);
    if (u.protocol !== "https:" || u.username || u.password) throw Error();
  } catch {
    return { ok: false, message: "Enter the original HTTPS document link." };
  }
  let source: string;
  try {
    source = prepareSource(String(form.get("text") ?? ""));
  } catch (e) {
    return { ok: false, message: messages[(e as Error).message] ?? "Invalid text." };
  }
  const config = geminiConfig();
  if (!config)
    return {
      ok: false,
      message:
        "AI assistance is off. The owner must set AI_ENABLED, GEMINI_FREE_PROJECT_CONFIRMED and GEMINI_API_KEY on the server.",
    };
  const { data: reservation, error } = await a.client.rpc(
    "reserve_extraction",
    {
      p_source: source_id,
      p_kind: kind,
      p_model: config.model,
      p_sha256: createHash("sha256").update(source).digest("hex"),
    },
  );
  if (error) return { ok: false, message: "AI quota check failed." };
  if (!reservation)
    return {
      ok: false,
      message:
        "Not reserved. Check the operations AI switch, the monthly call ceiling and that this source has AI use approved with a reference.",
    };
  const spec = extractors[kind];
  let state = "failed",
    code: string | null = null,
    input_tokens: number | undefined,
    output_tokens: number | undefined,
    result: AssistState;
  try {
    const reply = await generate(config, {
      system: spec.system,
      input: { source_text: source, source_url },
      schema: spec.schema,
      maxOutputTokens: spec.maxOutputTokens,
      timeoutMs: 45000,
    });
    ({ input_tokens, output_tokens } = reply);
    let draft;
    try {
      draft = spec.validate(reply.value, source);
    } catch (e) {
      state = "rejected";
      throw e;
    }
    const record = toEditorRecord(kind, draft, { source_id, source_url });
    const title = String(record.title ?? record.company_name);
    const recent =
      kind === "filing"
        ? await a.client
            .from("filings")
            .select("id,title")
            .ilike(
              "company_name",
              String(record.company_name).replace(/[%_\\]/g, "\\$&"),
            )
            .order("announced_at", { ascending: false })
            .limit(50)
        : await a.client
            .from("ipos")
            .select("id,title:company_name")
            .order("created_at", { ascending: false })
            .limit(200);
    state = "extracted";
    result = {
      ok: true,
      kind,
      record,
      duplicates: possibleDuplicates(title, recent.data ?? []),
      message:
        "Draft fields extracted. Check every value against the original document before saving. Saving keeps the record unverified.",
    };
  } catch (e) {
    code =
      e instanceof Error && /^[A-Z_]{1,60}$/.test(e.message)
        ? e.message
        : "AI_REQUEST_FAILED";
    result = {
      ok: false,
      message:
        messages[code] ??
        (state === "rejected"
          ? "Gemini output did not match the supplied text (" + code + "). Enter the record manually."
          : "Gemini request failed. Enter the record manually."),
    };
  }
  const done = await a.client.rpc("finish_extraction", {
    p_id: reservation,
    p_state: state,
    p_error: code,
    p_input: input_tokens ?? null,
    p_output: output_tokens ?? null,
  });
  if (done.error)
    console.error(JSON.stringify({ event: "ai_extraction_log_failed" }));
  return result;
}
