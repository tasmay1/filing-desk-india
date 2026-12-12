import { publicDesk } from "@/lib/data";
export const dynamic = "force-dynamic";
export async function GET() {
  const data = await publicDesk();
  return Response.json(data, {
    status: data.state === "unavailable" ? 503 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
