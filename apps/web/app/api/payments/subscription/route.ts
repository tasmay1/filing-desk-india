import { account } from "@/lib/auth";
import { siteOrigin } from "@/lib/config";
import { settings } from "@/lib/data";
import { service } from "@/lib/service";
import { reconcile } from "@/lib/settle";
import {
  sandbox,
  createOrder,
  createPlan,
  cancelPlan,
  testEntitled,
  checkoutProof,
  paymentId,
  orderId,
  gateway,
} from "@/lib/payments";
export async function POST(req: Request) {
  const deny = (status: number) => new Response(null, { status });
  if (!sandbox()) return deny(404);
  const a = await account();
  if (
    !siteOrigin() ||
    req.headers.get("origin") !== siteOrigin() ||
    a.state !== "authenticated" ||
    !a.admin
  )
    return deny(403);
  const db = service();
  if (!db) return deny(503);
  const user_id = a.user.id;
  const { data: row, error } = await db
    .from("test_subscriptions")
    .select("*")
    .eq("user_id", user_id)
    .in("state", ["active", "created", "paused", "halted"])
    .maybeSingle();
  if (error) return deny(503);
  const action = new URL(req.url).searchParams.get("action");
  const ok = (value: object) =>
    Response.json(
      { testOnly: true, ...value },
      { headers: { "Cache-Control": "private,no-store" } },
    );
  try {
    if (action === "status") {
      const { data, error } = await db
        .from("test_transactions")
        .select(
          "payment_id,order_id,subscription_id,state,amount_paise,refunded_paise,event_time",
        )
        .eq("user_id", user_id)
        .order("event_time", { ascending: false })
        .limit(50);
      if (error) return deny(503);
      const latest = data.find((t) => t.subscription_id === row?.provider_id);
      return ok({
        state: row?.state ?? "none",
        plan: row?.plan,
        until: row?.valid_until,
        entitled:
          !!row &&
          testEntitled(row, latest, row.provider_id, row.expected_paise),
        history: data,
      });
    }
    if (action === "cancel" && row) {
      await cancelPlan(row.provider_id);
      return ok({ pendingWebhook: true });
    }
    if (action === "verify" || action === "refund") {
      if (!req.headers.get("content-type")?.startsWith("application/json"))
        return deny(400);
      const body = await req.json();
      if (typeof body.payment !== "string" || !paymentId.test(body.payment))
        return deny(400);
      if (action === "refund") {
        const { data: t } = await db
          .from("test_transactions")
          .select("*")
          .eq("user_id", user_id)
          .eq("payment_id", body.payment)
          .eq("state", "captured")
          .maybeSingle();
        if (!t) return deny(409);
        const refund = await gateway(
          "payments/" + t.payment_id + "/refund",
          { amount: t.amount_paise },
          "full-" + t.payment_id,
        );
        if (
          refund.payment_id !== t.payment_id ||
          refund.amount !== t.amount_paise
        )
          return deny(502);
        return ok({ pendingWebhook: true });
      }
      const ref = body.reference;
      if (
        typeof ref !== "string" ||
        typeof body.signature !== "string" ||
        !checkoutProof(ref, body.payment, body.signature)
      )
        return deny(400);
      if (orderId.test(ref)) {
        const { data: order } = await db
          .from("test_orders")
          .select("id")
          .eq("user_id", user_id)
          .eq("id", ref)
          .maybeSingle();
        if (!order) return deny(403);
        await reconcile(db, "callback:" + body.payment, body.payment, order.id);
      } else if (ref !== row?.provider_id) return deny(403);
      // A subscription signature authenticates the checkout only. The charge must arrive independently.
      return ok({ pendingWebhook: true });
    }
    if (action === "order") {
      const { plans } = await settings();
      const order = await createOrder(plans.monthly);
      const saved = await db.from("test_orders").insert({ ...order, user_id });
      if (saved.error) return deny(409);
      return ok({
        order: order.id,
        amount: order.amount_paise,
        key: process.env.RAZORPAY_KEY_ID,
      });
    }
    if (!row && (action === "monthly" || action === "annual")) {
      const { plans } = await settings();
      const sub = await createPlan(action, plans[action]);
      const saved = await db
        .from("test_subscriptions")
        .insert({ ...sub, user_id });
      if (saved.error) {
        await cancelPlan(sub.provider_id);
        return deny(409);
      }
      return ok({
        subscription: sub.provider_id,
        key: process.env.RAZORPAY_KEY_ID,
      });
    }
    if (action === "resume" && row?.state === "created")
      return ok({
        subscription: row.provider_id,
        key: process.env.RAZORPAY_KEY_ID,
      });
    return deny(409);
  } catch {
    return deny(502);
  }
}
