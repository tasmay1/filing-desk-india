// Shared Gemini Developer API client. Server-only callers pass the key from the
// environment; it is never accepted from a request, form or database row.
export const geminiModels = [
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
] as const;
export type GeminiModel = (typeof geminiModels)[number];

export type GeminiConfig = { key: string; model: GeminiModel };

// Every switch must be on. Only a free, unbilled project is supported: the
// database books each call at ₹0 and has no paid call path.
export function geminiConfig(
  env: Record<string, string | undefined> = process.env,
): GeminiConfig | null {
  const key = env.GEMINI_API_KEY?.trim(),
    model = (env.GEMINI_MODEL?.trim() || geminiModels[0]) as GeminiModel;
  if (
    env.AI_ENABLED !== "true" ||
    env.GEMINI_FREE_PROJECT_CONFIRMED !== "true" ||
    !key ||
    key.length < 20 ||
    !geminiModels.includes(model)
  )
    return null;
  return { key, model };
}

export type GeminiRequest = {
  system: string;
  input: Record<string, unknown>;
  schema: Record<string, unknown>;
  maxOutputTokens: number;
  timeoutMs?: number;
};
export type GeminiResult = {
  value: unknown;
  input_tokens?: number;
  output_tokens?: number;
};
type Fetcher = typeof fetch;

// One request, no retries. Callers record the attempt and leave drafts intact on failure.
export async function generate(
  config: GeminiConfig,
  request: GeminiRequest,
  fetcher: Fetcher = fetch,
): Promise<GeminiResult> {
  const res = await fetcher(
    "https://generativelanguage.googleapis.com/v1beta/models/" +
      config.model +
      ":generateContent",
    {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(request.timeoutMs ?? 16000),
      headers: {
        "x-goog-api-key": config.key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: request.system }] },
        contents: [
          { role: "user", parts: [{ text: JSON.stringify(request.input) }] },
        ],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: request.maxOutputTokens,
          responseMimeType: "application/json",
          responseJsonSchema: request.schema,
        },
      }),
    },
  );
  if (!res.ok)
    throw Error(res.status === 429 ? "AI_RATE_LIMITED" : "AI_REQUEST_FAILED");
  return parseResponse(await res.json());
}

export function parseResponse(payload: unknown): GeminiResult {
  const p = payload as {
    candidates?: {
      finishReason?: string;
      content?: { parts?: { text?: string }[] };
    }[];
    usageMetadata?: {
      promptTokenCount?: number;
      candidatesTokenCount?: number;
    };
  };
  const candidate = p?.candidates?.[0],
    text = candidate?.content?.parts?.[0]?.text;
  if (candidate?.finishReason !== "STOP" || typeof text !== "string")
    throw Error("INVALID_AI_RESPONSE");
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw Error("INVALID_AI_RESPONSE");
  }
  return {
    value,
    input_tokens: p.usageMetadata?.promptTokenCount,
    output_tokens: p.usageMetadata?.candidatesTokenCount,
  };
}
