import { notFound, redirect } from "next/navigation";
import { account } from "@/lib/auth";
import { Section } from "@/components/shell";
import { SettingsForm, CostForm, Controls } from "@/components/editor";
import { money } from "@/lib/format";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Plans and expenses",
  robots: { index: false, follow: false },
};
export default async function Page() {
  const a = await account();
  if (a.state !== "authenticated") redirect("/profile");
  if (!a.admin) notFound();
  const month =
    new Date(new Date().getTime() + 19800000).toISOString().slice(0, 7) + "-01";
  const [settings, costs] = await Promise.all([
    a.client.from("site_settings").select("key,value"),
    a.client
      .from("cost_entries")
      .select("*")
      .eq("month", month)
      .order("created_at", { ascending: false }),
  ]);
  const values = Object.fromEntries(
    (settings.data ?? []).map((r) => [r.key, r.value]),
  );
  const total = (costs.data ?? []).reduce(
    (sum, r) => sum + Number(r.amount),
    0,
  );
  return (
    <Section
      active="/admin"
      title="Plans and expenses"
      description="Manage proposed pricing, public contact details and recorded operating costs."
    >
      <p>
        Recorded spending this month · {money(total)} /{" "}
        {money(values.budget?.monthly_limit ?? 1500)}
      </p>
      {total > Number(values.budget?.monthly_limit ?? 1500) && (
        <p className="notice">
          Recorded costs exceed the configured monthly budget.
        </p>
      )}
      {(settings.error || costs.error) && (
        <p className="notice">Some settings or expenses could not be loaded.</p>
      )}
      <div className="two-columns">
        <section className="panel pad">
          <SettingsForm
            {...values.plans}
            {...values.contact}
            budget={values.budget?.monthly_limit}
          />
        </section>
        <section className="panel pad">
          <Controls values={values.operations ?? {}} />
          <hr />
          <CostForm />
          <div className="list" style={{ marginTop: 24 }}>
            {costs.data?.map((r) => (
              <article key={r.id}>
                <h3>
                  {r.category} · {money(r.amount)}
                </h3>
                <p>{r.note}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </Section>
  );
}
