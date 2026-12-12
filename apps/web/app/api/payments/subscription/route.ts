import { account } from "@/lib/auth";
import { siteOrigin } from "@/lib/config";
import { service } from "@/lib/service";
import { sandbox, testSubscription, testEntitled } from "@/lib/payments";
export async function POST(req: Request) {
  if (!sandbox()) return new Response(null, { status: 404 });
  const a = await account();
  if (
    !siteOrigin() ||
    req.headers.get("origin") !== siteOrigin() ||
    a.state !== "authenticated" ||
    !a.admin
  )
    return new Response(null, { status: 403 });
  const db = service();
  if (!db) return new Response(null, { status: 503 });
  const { data: row, error } = await db
    .from("test_subscriptions")
    .select("provider_id,state,valid_until")
    .eq("user_id", a.user.id)
    .in("state", ["active", "created", "paused", "halted"])
    .maybeSingle();
  if (error) return new Response(null, { status: 503 });
  const action = new URL(req.url).searchParams.get("action");
  try {
    if (action === "status")
      return Response.json({
        testOnly: true,
        state: row?.state ?? "none",
        entitled: !!row && testEntitled(row),
      });
    if (action === "cancel" && row) {
      await testSubscription(row.provider_id);
      return Response.json({ testOnly: true, pendingWebhook: true });
    }
    if (!row && (action === "monthly" || action === "annual")) {
      const plan =
        action === "monthly"
          ? process.env.RAZORPAY_MONTHLY_PLAN
          : process.env.RAZORPAY_ANNUAL_PLAN;
      const sub = await testSubscription(undefined, plan);
      const saved = await db
        .from("test_subscriptions")
        .insert({ provider_id: sub.id, user_id: a.user.id, plan: action });
      if (saved.error) {
        await testSubscription(sub.id);
        return new Response(null, { status: 409 });
      }
      return Response.json({ testOnly: true, subscription: sub.id });
    }
    return new Response(null, { status: 409 });
  } catch {
    return new Response(null, { status: 502 });
  }
}
