import { signatureValid, sandbox } from "@/lib/payments";
import { service } from "@/lib/service";
export async function POST(req: Request) {
  if (!sandbox()) return new Response(null, { status: 404 });
  const reader = req.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  let size = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if ((size += value.length) > 65536) {
      await reader.cancel();
      return new Response(null, { status: 413 });
    }
    chunks.push(value);
  }
  const raw = Buffer.concat(chunks);
  if (
    !signatureValid(
      raw,
      req.headers.get("x-razorpay-signature") ?? "",
      process.env.RAZORPAY_WEBHOOK_SECRET ?? "",
    )
  )
    return new Response(null, { status: 401 });
  const event = req.headers.get("x-razorpay-event-id");
  if (!event || event.length > 128) return new Response(null, { status: 400 });
  let data;
  try {
    data = JSON.parse(raw.toString("utf8"));
  } catch {
    return new Response(null, { status: 400 });
  }
  const sub = data?.payload?.subscription?.entity;
  if (
    !sub ||
    ![
      "subscription.activated",
      "subscription.charged",
      "subscription.cancelled",
      "subscription.halted",
      "subscription.paused",
      "subscription.resumed",
      "subscription.completed",
      "subscription.expired",
    ].includes(data.event)
  )
    return new Response(null, { status: 204 });
  if (
    !Number.isSafeInteger(data.created_at) ||
    !/^sub_[a-zA-Z0-9]+$/.test(sub.id) ||
    ![
      "active",
      "cancelled",
      "completed",
      "expired",
      "paused",
      "halted",
    ].includes(sub.status) ||
    (sub.current_end != null &&
      (!Number.isSafeInteger(sub.current_end) ||
        sub.current_end > 9999999999 ||
        sub.current_end < 0))
  )
    return new Response(null, { status: 400 });
  const db = service();
  if (!db) return new Response(null, { status: 503 });
  const { error } = await db.rpc("process_test_event", {
    p_event: event,
    p_subscription: sub.id,
    p_state: sub.status,
    p_time: data.created_at,
    p_until: sub.current_end
      ? new Date(sub.current_end * 1000).toISOString()
      : null,
  });
  return new Response(null, { status: error ? 503 : 204 });
}
