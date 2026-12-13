import { gateway, paymentId, orderId, subId } from "./payments";
import type { SupabaseClient } from "@supabase/supabase-js";
// Re-fetch the canonical entity. Never persist provider response bodies, contact or instrument details.
export async function reconcile(
  db: SupabaseClient,
  event: string,
  id: string,
  ref?: string,
) {
  if (!paymentId.test(id)) throw Error("Invalid payment");
  const p = await gateway("payments/" + id);
  if (
    p.id !== id ||
    p.currency !== "INR" ||
    !Number.isSafeInteger(p.amount) ||
    p.amount <= 0 ||
    !Number.isSafeInteger(p.created_at)
  )
    throw Error("Unexpected payment");
  if (!ref) {
    const { data, error } = await db
      .from("test_transactions")
      .select("order_id,subscription_id")
      .eq("payment_id", id)
      .maybeSingle();
    if (error) throw Error("Lookup failed");
    ref = data?.subscription_id || data?.order_id || p.order_id;
  }
  if (
    !ref ||
    (!subId.test(ref) && !orderId.test(ref)) ||
    (orderId.test(ref) && p.order_id !== ref)
  )
    throw Error("Unlinked payment");
  if (!["captured", "failed", "refunded"].includes(p.status)) return false;
  const refunded = p.amount_refunded ?? 0;
  if (
    !Number.isSafeInteger(refunded) ||
    refunded < 0 ||
    refunded > p.amount ||
    (p.status === "refunded" && !refunded)
  )
    throw Error("Unexpected refund");
  const state =
    refunded === p.amount
      ? "refunded"
      : refunded
        ? "partially_refunded"
        : p.status;
  const { error } = await db.rpc("record_test_payment", {
    p_event: event,
    p_ref: ref,
    p_payment: id,
    p_amount: p.amount,
    p_state: state,
    p_when: p.created_at,
    p_refunded: refunded,
  });
  if (error) throw Error("Payment unmatched");
  return true;
}
