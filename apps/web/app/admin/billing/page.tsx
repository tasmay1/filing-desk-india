import { notFound } from "next/navigation";
import { account } from "@/lib/auth";
import { Section } from "@/components/shell";
import { sandbox } from "@/lib/payments";
import { settings } from "@/lib/data";
import { rupees, istDate } from "@/lib/format";
import Console from "./console";
export const dynamic = "force-dynamic";
export default async function Billing() {
  const a = await account();
  if (a.state !== "authenticated" || !a.admin) notFound();
  const [payments, subs, { plans }] = await Promise.all([
    a.client
      .from("test_transactions")
      .select("payment_id,state,amount_paise,refunded_paise,updated_at")
      .order("updated_at", { ascending: false })
      .limit(40),
    a.client
      .from("test_subscriptions")
      .select("provider_id,plan,state,valid_until")
      .order("created_at", { ascending: false })
      .limit(40),
    settings(),
  ]);
  return (
    <Section
      active="/admin"
      title="Test billing"
      description="Administrator sandbox · no live payments or paid access."
    >
      {sandbox() ? (
        <Console monthly={plans.monthly} annual={plans.annual} />
      ) : (
        <p className="notice">
          Checkout disabled. Test credentials and a restricted staging
          environment are required.
        </p>
      )}
      <div className="two-columns">
        <section className="panel pad">
          <h2>Recent subscription tests</h2>
          {subs.error
            ? "Status unavailable"
            : !subs.data.length
              ? "No subscriptions"
              : subs.data.map((s) => (
                  <p key={s.provider_id}>
                    {s.provider_id} · {s.plan} · {s.state}{" "}
                    {s.valid_until ? " · " + istDate(s.valid_until) : ""}
                  </p>
                ))}
        </section>
        <section className="panel pad">
          <h2>Payments and refunds</h2>
          {payments.error
            ? "Ledger unavailable"
            : !payments.data.length
              ? "No test payments"
              : payments.data.map((p) => (
                  <p key={p.payment_id}>
                    {istDate(p.updated_at)} · {p.payment_id} ·{" "}
                    {rupees(p.amount_paise / 100)} · {p.state} · refunded{" "}
                    {rupees(p.refunded_paise / 100)}
                  </p>
                ))}
        </section>
      </div>
    </Section>
  );
}
