"use client";
import { useState } from "react";
type Payment = {
  payment_id: string;
  state: string;
  amount_paise: number;
  refunded_paise: number;
  event_time: number;
};
type Result = {
  testOnly: boolean;
  key?: string;
  order?: string;
  subscription?: string;
  state?: string;
  entitled?: boolean;
  history?: Payment[];
  amount?: number;
};
type Completion = { razorpay_payment_id: string; razorpay_signature: string };
type Checkout = new (o: Record<string, unknown>) => {
  open(): void;
  on(name: string, callback: () => void): void;
};
async function request(action: string, body?: object): Promise<Result> {
  const response = await fetch("/api/payments/subscription?action=" + action, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  if (!response.ok) throw Error();
  const result = await response.json();
  if (result.testOnly !== true) throw Error();
  return result;
}
async function load() {
  const host = window as Window & { Razorpay?: Checkout };
  if (!host.Razorpay)
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve();
      script.onerror = reject;
      document.head.append(script);
    });
  if (!host.Razorpay) throw Error();
  return host.Razorpay;
}
export default function Console({
  monthly,
  annual,
}: {
  monthly: number;
  annual: number;
}) {
  const [report, setReport] = useState<Result>(),
    [message, setMessage] = useState(
      "Load status to inspect your test account.",
    ),
    [busy, setBusy] = useState(false);
  async function run(action: string, body?: object) {
    if (busy) return;
    if (
      ["cancel", "refund"].includes(action) &&
      !confirm(
        action === "cancel"
          ? "Cancel this test subscription now?"
          : "Refund this entire test payment?",
      )
    )
      return;
    setBusy(true);
    setMessage("Contacting the test service…");
    try {
      const checkout = ["monthly", "annual", "order", "resume"].includes(action)
        ? await load()
        : null;
      const res = await request(action, body);
      if (!checkout) {
        const report = action === "status" ? res : await request("status");
        setReport(report);
        setMessage(
          action === "status"
            ? "Status refreshed."
            : "Request received. Refresh after webhook confirmation.",
        );
        return;
      }
      if (
        !res.key?.startsWith("rzp_test_") ||
        (!res.order && !res.subscription)
      )
        throw Error();
      const box = new checkout({
        key: res.key,
        name: "Filing Desk India · Test",
        description: "Sandbox only",
        ...(res.order
          ? { order_id: res.order, amount: res.amount, currency: "INR" }
          : { subscription_id: res.subscription }),
        handler: (p: Completion) =>
          run("verify", {
            reference: res.order || res.subscription,
            payment: p.razorpay_payment_id,
            signature: p.razorpay_signature,
          }),
        modal: {
          ondismiss: () =>
            setMessage("Checkout dismissed. Refresh status before retrying."),
        },
      });
      box.on("payment.failed", () =>
        setMessage("Checkout failed. Check payment history before retrying."),
      );
      box.open();
      setMessage("Awaiting gateway verification.");
    } catch {
      setMessage(
        "Unable to complete the test. Refresh status before retrying.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel pad">
      <h2>Manage my test subscription</h2>
      <p>
        Two test cycles. A one-time order tests checkout only. Payment methods,
        including UPI where available, are offered by Razorpay.
      </p>
      <div className="actions">
        {[
          ["status", "Refresh status"],
          ["order", "Test order ₹" + monthly],
          ["monthly", "Monthly ₹" + monthly],
          ["annual", "Annual ₹" + annual],
          ["resume", "Resume checkout"],
          ["cancel", "Cancel subscription"],
        ].map(([key, title]) => (
          <button
            className="button"
            disabled={busy}
            key={key}
            onClick={() => run(key)}
          >
            {title}
          </button>
        ))}
      </div>
      <p role="status">{message}</p>
      {report && (
        <p>
          Subscription · {report.state} · Test entitlement{" "}
          {report.entitled ? "active" : "inactive"}
        </p>
      )}
      {report?.history?.map((p) => (
        <article key={p.payment_id}>
          <h3>Test receipt · {p.payment_id}</h3>
          <p>
            {new Date(p.event_time * 1000).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            })}{" "}
            IST · ₹{p.amount_paise / 100} · {p.state} · refunded ₹
            {p.refunded_paise / 100} · No tax invoice
          </p>
          {p.state === "captured" && (
            <button
              className="button"
              disabled={busy}
              onClick={() => run("refund", { payment: p.payment_id })}
            >
              Full test refund
            </button>
          )}
        </article>
      ))}
    </section>
  );
}
