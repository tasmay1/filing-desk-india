import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import {
  checkoutProof,
  createOrder,
  createPlan,
  sandbox,
  testEntitled,
  paise,
  cancelPlan,
  gateway,
} from "./payments.ts";
test("test gateway rejects live keys and checks stored price, provider IDs, signed payment and entitlement", async (t) => {
  const key = randomBytes(32).toString("hex");
  Object.assign(process.env, {
    DEPLOYMENT_STAGE: "staging",
    RAZORPAY_TEST_ENABLED: "true",
    RAZORPAY_KEY_ID: "rzp_test_mock",
    RAZORPAY_KEY_SECRET: key,
    RAZORPAY_WEBHOOK_SECRET: randomBytes(32).toString("hex"),
    RAZORPAY_MONTHLY_PLAN: "plan_month",
    RAZORPAY_ANNUAL_PLAN: "plan_year",
  });
  const sign = (v: string) => createHmac("sha256", key).update(v).digest("hex");
  assert.ok(sandbox());
  assert.ok(checkoutProof("order_A", "pay_B", sign("order_A|pay_B")));
  assert.ok(checkoutProof("sub_A", "pay_B", sign("pay_B|sub_A")));
  assert.ok(!checkoutProof("sub_C", "pay_B", sign("pay_B|sub_A")));
  assert.throws(() => paise(-1));
  t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
    assert.equal(init.redirect, "error");
    const input = JSON.parse(String(init.body ?? "{}"));
    if (url.endsWith("/orders"))
      return Response.json({ ...input, id: "order_A", status: "created" });
    if (url.includes("/plans/"))
      return Response.json({
        id: url.split("/").at(-1),
        period: url.endsWith("year") ? "yearly" : "monthly",
        interval: 1,
        item: { currency: "INR", amount: url.endsWith("year") ? 99900 : 9900 },
      });
    return Response.json({
      id: "sub_A",
      status: "created",
      plan_id: input.plan_id,
    });
  });
  assert.equal((await createOrder(99)).amount_paise, 9900);
  assert.equal((await createPlan("monthly", 99)).expected_paise, 9900);
  assert.equal((await createPlan("annual", 999)).expected_paise, 99900);
  await assert.rejects(createPlan("monthly", 100));
  await cancelPlan("sub_A");
  await assert.rejects(gateway("orders/../secrets"));
  const active = {
    state: "active",
    valid_until: new Date(Date.now() + 86400000).toISOString(),
  };
  const txn = {
    subscription_id: "sub_A",
    amount_paise: 9900,
    event_time: 1,
    state: "captured",
  };
  assert.ok(!testEntitled(active));
  assert.ok(testEntitled(active, txn, "sub_A", 9900));
  assert.ok(
    !testEntitled(active, { ...txn, state: "refunded" }, "sub_A", 9900),
  );
  process.env.RAZORPAY_KEY_ID = "rzp_live_mock";
  assert.ok(!sandbox());
  await assert.rejects(createOrder(99));
  process.env.DEPLOYMENT_STAGE = "beta";
  process.env.RAZORPAY_KEY_ID = "rzp_test_mock";
  assert.ok(!sandbox());
});
