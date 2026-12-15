import { revalidatePath } from "next/cache";
import {
  autoPublishSecret,
  authorized,
  parseAutoPublishBatch,
  AUTO_PUBLISH_MAX_BYTES,
} from "@/lib/auto-publish";
import { service } from "@/lib/service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
// Publishes verified news immediately. The database refuses unless the owner has
// switched on the auto_publish flag and opted in each source.
export async function POST(request: Request) {
  const secret = autoPublishSecret();
  if (!secret)
    return json({ error: "Automatic publication not configured" }, 503);
  if (!authorized(request.headers.get("authorization"), secret))
    return json({ error: "Unauthorized" }, 401);
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > AUTO_PUBLISH_MAX_BYTES)
    return json({ error: "Batch too large" }, 413);
  let rows;
  try {
    rows = parseAutoPublishBatch(await request.text());
  } catch (e) {
    return json(
      {
        error:
          e instanceof Error && e.message.startsWith("Record ")
            ? e.message
            : "Invalid batch",
      },
      422,
    );
  }
  const client = service();
  if (!client) return json({ error: "Database not configured" }, 503);
  const { data, error } = await client.rpc("auto_publish_editorial", {
    p_rows: rows,
  });
  if (error) {
    const off = error.message.includes("switched off");
    return json(
      {
        error: off
          ? "Automatic publication is switched off"
          : "Publication unavailable",
      },
      off ? 409 : 503,
    );
  }
  if (data?.error) return json(data, 422);
  if (data?.published > 0) revalidatePath("/", "layout");
  return json(data);
}
