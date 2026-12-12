import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/components/shell";
import { settings } from "@/lib/data";
const policies: Record<string, { title: string; paragraphs: string[] }> = {
  editorial: {
    title: "Editorial policy",
    paragraphs: [
      "Filing Desk India explains financial information using official disclosures and authorized reporting. Coverage should identify sources, link to original material, distinguish verified facts from context and show publication and update times in IST.",
      "A story enters the editorial queue before publication. Editors verify the original announcement, significant figures and relevant dates. Sources must have current public display permissions. Sponsored coverage must identify the sponsor.",
      "Development examples are labelled and appear only when the development demonstration setting is enabled. Financial recommendations, stock tips and guaranteed return claims are excluded.",
    ],
  },
  corrections: {
    title: "Corrections policy",
    paragraphs: [
      "A material correction should describe the change and show when the article was updated. Retractions should explain why the content was withdrawn when the facts permit. The editorial system retains a revision record.",
      "To report an error, provide the article URL, the disputed statement and an original supporting source through the published contact channel.",
    ],
  },
  privacy: {
    title: "Privacy notice",
    paragraphs: [
      "Filing Desk India uses browser storage to remember the selected theme. The labelled development preview can also store saved stories, IPOs and companies in the current browser.",
      "When Supabase account services are configured, account data includes your email, profile preferences, saved stories, tracked IPOs and watchlist symbols. Sign-in uses session cookies. A configured Google sign-in option redirects you to Google.",
      "You can permanently delete your account and associated profile, saved items and watchlists through Account settings. Provider logs and backup retention require a published retention policy before public launch.",
      "The operator must complete this notice with its identity, support contact, purposes, retention periods, processor details and applicable consent choices before launching accounts publicly. Advertising and analytics integrations remain disabled.",
    ],
  },
  terms: {
    title: "Terms of use",
    paragraphs: [
      "Filing Desk India provides general financial information and educational tools. Verify important numbers, schedules and disclosures against the original source. Illustrative development material must not be relied upon for a financial decision.",
      "Calculator estimates reflect the inputs and assumptions shown. Actual investment results, borrowing costs, taxes and charges may differ.",
      "Operator-approved production terms, applicable jurisdiction, consumer terms and subscription conditions require review before public launch.",
    ],
  },
  disclaimer: {
    title: "Financial disclaimer",
    paragraphs: [
      "Filing Desk India provides financial information and education. Reading the site does not establish an advisory relationship. Articles and calculators do not constitute personalized recommendations to buy, sell or subscribe to a security.",
      "Investments involve risk, including loss of capital. Review the original exchange filing, prospectus or economic release before relying on a figure, event date or claim.",
      "Grey market premium collection and display remain disabled pending independent regulatory and commercial data permissions review.",
    ],
  },
  advertising: {
    title: "Advertising disclosure",
    paragraphs: [
      "Live advertising and paid subscriptions are disabled until provider credentials and approvals have been verified. Sponsored articles must be clearly labelled with the sponsor disclosure.",
      "Advertising and sponsorship policies require operator review before launch. Sponsored content follows the same source verification and correction requirements as other coverage.",
    ],
  },
  contact: {
    title: "Contact",
    paragraphs: [
      "The public editorial and support channel will appear here when the operator configures its verified contact details.",
    ],
  },
};
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const key = (await params).slug;
  return {
    title: Object.hasOwn(policies, key) ? policies[key].title : "Policies",
    robots: { index: false, follow: true },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = (await params).slug;
  if (!Object.hasOwn(policies, slug)) notFound();
  const policy = policies[slug],
    { contact } = await settings();
  return (
    <Shell>
      <article className="width policy">
        <h1>{policy.title}</h1>
        {slug === "contact" && contact.email ? (
          <p>
            {contact.operator}
            <br />
            <a className="link" href={"mailto:" + contact.email}>
              {contact.email}
            </a>
            <br />
            {contact.address}
          </p>
        ) : (
          policy.paragraphs.map((p) => <p key={p}>{p}</p>)
        )}
      </article>
    </Shell>
  );
}
