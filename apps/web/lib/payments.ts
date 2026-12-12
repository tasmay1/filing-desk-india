import { createHmac, timingSafeEqual } from "node:crypto";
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
    !!process.env.RAZORPAY_KEY_SECRET &&
    (process.env.RAZORPAY_WEBHOOK_SECRET?.length ?? 0) >= 24
  );
}
export async function testSubscription(id?: string, plan?: string) {
  if (
    !sandbox() ||
    (id && !/^sub_[a-zA-Z0-9]+$/.test(id)) ||
    (!id && !/^plan_[a-zA-Z0-9]+$/.test(plan ?? ""))
  )
    throw Error("Test billing unavailable");
  const auth = Buffer.from(
    process.env.RAZORPAY_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET,
  ).toString("base64");
  const res = await fetch(
    "https://api.razorpay.com/v1/subscriptions" +
      (id ? "/" + id + "/cancel" : ""),
    {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: "Basic " + auth,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(
        id
          ? { cancel_at_cycle_end: false }
          : { plan_id: plan, total_count: 2, customer_notify: 0 },
      ),
    },
  );
  if (!res.ok) throw Error("Test operation refused");
  const body = await res.json();
  if (
    !/^sub_[a-zA-Z0-9]+$/.test(body.id) ||
    (id && body.id !== id) ||
    (!id && body.plan_id !== plan)
  )
    throw Error("Invalid test subscription");
  return body;
}
export function testEntitled(row: {
  state: string;
  valid_until: string | null;
}) {
  return (
    row.state === "active" &&
    !!row.valid_until &&
    Date.parse(row.valid_until) > Date.now()
  );
}
