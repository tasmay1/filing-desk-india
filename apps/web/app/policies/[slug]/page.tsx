import { Feedback } from "@/components/feedback";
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
      "Filing Desk India uses browser storage to remember the selected theme and cache the offline notice and app icons. Research queries are processed on your device. The feedback form prepares an email for you to review and send. The labelled development preview can also store saved stories, IPOs and companies in the current browser.",
      "When Supabase account services are configured, account data includes your email, profile preferences, saved stories, tracked IPOs and watchlist symbols. Sign-in uses session cookies. A configured Google sign-in option redirects you to Google.",
      "You can permanently delete your account and associated profile, saved items and watchlists through Account settings. An account remains active until deletion. Residual copies in backups are subject to the publisher’s approved retention schedule.",
      "We use account data to sign you in, synchronize saved items and prevent abuse. Supabase processes account and database information. Optional sign-in, email delivery and security providers process the data required for those functions. We do not run advertising or audience tracking. Use the publisher contact below for access or correction requests.",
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
  grievance: {
    title: "Grievance redressal",
    paragraphs: [
      "To raise a complaint, identify the article, include its URL and publication date, and describe the correction or action requested. Include a contact address for our reply. Please omit account credentials and financial identifiers.",
    ],
  },
  contact: {
    title: "Contact",
    paragraphs: ["Use the form to prepare an editorial enquiry."],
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
    alternates: { canonical: "/policies/" + key },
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
        {slug !== "contact" && policy.paragraphs.map((p) => <p key={p}>{p}</p>)}
        {["contact", "corrections"].includes(slug) && (
          <Feedback email={contact.email} correction={slug === "corrections"} />
        )}
        {contact.email && contact.operator && contact.address ? (
          <p>
            {contact.operator}
            <br />
            <a className="link" href={"mailto:" + contact.email}>
              {contact.email}
            </a>
            <br />
            {contact.address}
            <br />
            {contact.grievance_officer && contact.grievance_email && (
              <>
                Grievance officer · {contact.grievance_officer} ·{" "}
                <a className="link" href={"mailto:" + contact.grievance_email}>
                  {contact.grievance_email}
                </a>
              </>
            )}
          </p>
        ) : (
          <p>
            Publisher identity, registered address and grievance details await
            verification.
          </p>
        )}
      </article>
    </Shell>
  );
}
