import { redirect } from "next/navigation";
import { account } from "@/lib/auth";
import { Section } from "@/components/shell";
import { Preferences, DeleteAccount } from "@/components/personal";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Account settings",
  robots: { index: false, follow: false },
};
export default async function Page() {
  const a = await account();
  if (a.state !== "authenticated") redirect("/profile");
  const { data, error } = await a.client
    .from("profiles")
    .select("display_name,preferences")
    .eq("id", a.user.id)
    .single();
  return (
    <Section
      active="/profile"
      title="Account settings"
      description="Personalize your desk and manage your data."
    >
      <div className="two-columns">
        <section className="panel pad">
          {error ? (
            <p>Preferences could not be loaded. Refresh to try again.</p>
          ) : (
            <Preferences
              name={data?.display_name ?? ""}
              preferences={data?.preferences ?? {}}
            />
          )}
        </section>
        <section className="panel pad">
          <DeleteAccount />
        </section>
      </div>
    </Section>
  );
}
