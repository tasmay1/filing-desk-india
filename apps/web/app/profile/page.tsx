import Link from "next/link";
import { isDemo, demoNews } from "@/lib/demo";
import { LocalProfile } from "@/components/personal";
import { Section } from "@/components/shell";
import { headers } from "next/headers";
import { AuthForm, SecurityForm } from "@/components/auth-form";
import { account } from "@/lib/auth";
import { registrationOpen, siteOrigin } from "@/lib/config";
import { signOut } from "./actions";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Your profile",
  robots: { index: false, follow: false },
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ auth?: string }>;
}) {
  const a = await account(),
    query = await searchParams;
  const factors =
    a.state === "authenticated" ? await a.client.auth.mfa.listFactors() : null;
  const aal =
    a.state === "authenticated"
      ? await a.client.auth.mfa.getAuthenticatorAssuranceLevel()
      : null;
  return (
    <Section
      active="/profile"
      title={
        a.state === "authenticated"
          ? "Your profile"
          : "Your Filing Desk account"
      }
      description="Your financial news, companies and IPOs in one place."
    >
      <div className="two-columns">
        {isDemo() && (
          <LocalProfile
            topics={[...new Set(demoNews.map((a) => a.category))]}
          />
        )}
        <section className="panel pad">
          <h2>
            {a.state === "authenticated"
              ? "Account details"
              : "Access your account"}
          </h2>
          {query.auth && (
            <p className="notice" role="status">
              {["confirmed", "recovery"].includes(query.auth) &&
              a.state === "authenticated"
                ? "Account confirmed."
                : "The sign-in request could not be completed. Try again."}
            </p>
          )}
          {a.state === "authenticated" ? (
            <>
              <p>{a.user.email}</p>
              <SecurityForm
                factor={factors?.data?.totp[0]?.id}
                verified={aal?.data?.currentLevel === "aal2"}
                recovery={query.auth === "recovery"}
              />
              <p>{a.admin ? "Administrator" : "Reader"}</p>
              <div className="actions">
                <Link href="/account">Account settings</Link>
                <Link href="/watchlist">Watchlist and saved stories</Link>
                {a.admin && <Link href="/admin">Admin workspace</Link>}
                <form action={signOut}>
                  <button>Sign out</button>
                </form>
              </div>
            </>
          ) : (
            <>
              {a.state === "unconfigured" && (
                <p className="notice" role="status">
                  Account access will be available once Supabase Auth is
                  configured.
                </p>
              )}
              {a.state === "unavailable" && (
                <p className="notice" role="status">
                  The account service is temporarily unavailable.
                </p>
              )}
              <AuthForm
                allowRegistration={registrationOpen()}
                siteKey={process.env.TURNSTILE_SITE_KEY}
                nonce={(await headers()).get("x-nonce") ?? undefined}
                ready={a.state === "anonymous"}
                google={
                  registrationOpen() &&
                  process.env.AUTH_GOOGLE_ENABLED === "true" &&
                  Boolean(siteOrigin())
                }
              />
            </>
          )}
        </section>
        {!isDemo() && (
          <section className="panel pad identity-promo">
            <h2>Make the desk yours</h2>
            <ul className="bullets">
              <li>Save briefings and track IPOs</li>
              <li>Follow company filings</li>
              <li>Choose your news interests</li>
              <li>Manage your account and personal data</li>
            </ul>
          </section>
        )}
      </div>
    </Section>
  );
}
