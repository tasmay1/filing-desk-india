import { subscriptionDashboard } from "@/lib/data";

export const dynamic = "force-dynamic";
export async function GET() {
  const data = await subscriptionDashboard();
  return Response.json({
    state: data.enabled ? data.rows.length ? "available" : "unavailable" : "permission_pending",
    refreshed_at: new Date().toISOString(),
    items: data.rows,
  }, { headers: { "Cache-Control": "no-store" } });
}
