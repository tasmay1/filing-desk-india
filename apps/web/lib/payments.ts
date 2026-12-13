import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";
export function signatureValid(raw: Buffer, signature: string, secret: string) {
  if (secret.length < 24 || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  return timingSafeEqual(
    createHmac("sha256", secret).update(raw).digest(),
    Buffer.from(signature, "hex"),
  );
}
export function sandbox() {
  return (
    process.env.DEPLOYMENT_STAGE === "staging" &&
    process.env.RAZORPAY_TEST_ENABLED === "true" &&
    /^rzp_test_[a-zA-Z0-9]+$/.test(process.env.RAZORPAY_KEY_ID ?? "") &&
    (process.env.RAZORPAY_KEY_SECRET?.length ?? 0) >= 24 &&
    (process.env.RAZORPAY_WEBHOOK_SECRET?.length ?? 0) >= 24 &&
    process.env.RAZORPAY_WEBHOOK_SECRET !== process.env.RAZORPAY_KEY_SECRET
  );
}
export const orderId = /^order_[A-Za-z0-9]{1,64}$/,
  paymentId = /^pay_[A-Za-z0-9]{1,64}$/,
  subId = /^sub_[A-Za-z0-9]{1,64}$/;
export function checkoutProof(ref: string, payment: string, sig: string) {
  if (
    !sandbox() ||
    !paymentId.test(payment) ||
    !(orderId.test(ref) || subId.test(ref))
  )
    return false;
  const signed = orderId.test(ref) ? ref + "|" + payment : payment + "|" + ref;
  return signatureValid(
    Buffer.from(signed),
    sig,
    process.env.RAZORPAY_KEY_SECRET!,
  );
}
export async function gateway(
  path: string,
  body?: Record<string, string | number | boolean>,
  idem?: string,
) {
  if (
    !sandbox() ||
    !/^(orders|plans\/plan_[A-Za-z0-9]+|subscriptions(\/sub_[A-Za-z0-9]+\/cancel)?|payments\/pay_[A-Za-z0-9]+(\/refund)?)$/.test(
      path,
    )
  )
    throw Error("Test billing unavailable");
  const auth = Buffer.from(
    process.env.RAZORPAY_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET,
  ).toString("base64");
  const r = await fetch("https://api.razorpay.com/v1/" + path, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    headers: {
      Authorization: "Basic " + auth,
      "Content-Type": "application/json",
      ...(idem ? { "X-Refund-Idempotency": idem } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw Error("Gateway refused test request");
  return await r.json();
}
export function paise(price: number) {
  const n = price * 100;
  if (!Number.isSafeInteger(n) || n < 100 || n > 10000000)
    throw Error("Invalid price");
  return n;
}
export async function createOrder(price: number) {
  const amount = paise(price),
    receipt = randomUUID();
  const order = await gateway("orders", { amount, currency: "INR", receipt });
  if (
    !orderId.test(order.id) ||
    order.receipt !== receipt ||
    order.amount !== amount ||
    order.currency !== "INR" ||
    order.status !== "created"
  )
    throw Error("Unexpected order");
  return { id: order.id as string, receipt, amount_paise: amount };
}
export async function createPlan(plan: "monthly" | "annual", price: number) {
  const id =
    plan === "monthly"
      ? process.env.RAZORPAY_MONTHLY_PLAN
      : process.env.RAZORPAY_ANNUAL_PLAN;
  if (!id || !/^plan_[A-Za-z0-9]+$/.test(id)) throw Error("Missing plan");
  const expected = paise(price),
    remote = await gateway("plans/" + id);
  if (
    remote.id !== id ||
    remote.period !== (plan === "annual" ? "yearly" : "monthly") ||
    remote.interval !== 1 ||
    remote.item?.currency !== "INR" ||
    remote.item?.amount !== expected
  )
    throw Error("Plan mismatch");
  const sub = await gateway("subscriptions", {
    plan_id: id,
    total_count: 2,
    customer_notify: 0,
  });
  if (!subId.test(sub.id) || sub.plan_id !== id || sub.status !== "created")
    throw Error("Unexpected test subscription");
  return {
    provider_id: sub.id as string,
    plan,
    expected_paise: expected,
    provider_plan: id,
  };
}
export async function cancelPlan(id: string) {
  if (!subId.test(id)) throw Error("Unknown subscription");
  const sub = await gateway("subscriptions/" + id + "/cancel", {
    cancel_at_cycle_end: false,
  });
  if (sub.id !== id) throw Error("Unexpected subscription");
}
export function testEntitled(
  row: { state: string; valid_until: string | null },
  last?: {
    state: string;
    subscription_id: string;
    amount_paise: number;
    event_time: number;
  },
  ref?: string,
  price?: number,
) {
  return (
    sandbox() &&
    row.state === "active" &&
    !!row.valid_until &&
    Date.parse(row.valid_until) > Date.now() &&
    !!ref &&
    last?.subscription_id === ref &&
    last.state === "captured" &&
    last.amount_paise === price
  );
}
