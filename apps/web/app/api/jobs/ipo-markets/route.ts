import { timingSafeEqual } from "node:crypto";
import { syncIposMarkets } from "@/lib/ipos-markets-sync";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;
export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 32)
    return Response.json(
      { error: "Scheduler not configured" },
      { status: 503 },
    );
  const supplied = request.headers.get("authorization") ?? "",
    expected = "Bearer " + secret;
  if (
    Buffer.byteLength(supplied) !== Buffer.byteLength(expected) ||
    !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))
  )
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const result = await syncIposMarkets();
    return Response.json(result, {
      status: result.state === "partial" ? 503 : 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "IPO sync unavailable" }, { status: 503 });
  }
}
