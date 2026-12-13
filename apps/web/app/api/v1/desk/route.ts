import { providerApiAllowed, publicDesk, subscriptionDashboard } from "@/lib/data";
export const dynamic = "force-dynamic";
export async function GET() {
  const [data, allowed] = await Promise.all([publicDesk(), providerApiAllowed()]);
  const publicCatalog = allowed ? data.ipos : data.ipos.filter((ipo) => ipo.source?.name !== "ipos.markets");
  const ids = new Set(publicCatalog.map(ipo => ipo.id));
  const subscriptions = allowed ? await subscriptionDashboard(false) : { rows: [] };
  return Response.json({
    ...data, ipos: publicCatalog,
    events: allowed ? data.events : data.events.filter((event) => event.source?.name !== "ipos.markets"),
    ipo_subscriptions: subscriptions.rows.filter(row => ids.has(row.ipo_id)),
  }, {
    status: data.state === "unavailable" ? 503 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
