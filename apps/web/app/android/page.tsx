import Link from "next/link";
import {
  Bell,
  Calculator,
  ChartNoAxesCombined,
  FileText,
  Scale,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { Section } from "@/components/shell";
import { TerminalPanel, PanelHead } from "@/components/terminal/panel";
import { StatusBadge } from "@/components/terminal/status-badge";

export const metadata = {
  title: "Android App & Platform Overview",
  alternates: { canonical: "/android" },
  description:
    "Filing Desk India: Financial Markets. Simplified. Web terminal and upcoming Android companion for verified Indian market news, IPOs, corporate filings, and financial calculators.",
};

export default function AndroidLandingPage() {
  const pillars = [
    {
      icon: NewspaperIcon,
      title: "Verified Financial News & Morning Desk",
      desc: "Curated Indian and global market briefings with source citations, verification timestamps, and distraction-free reading.",
      href: "/morning-desk",
    },
    {
      icon: ChartNoAxesCombined,
      title: "IPO Intelligence Centre",
      desc: "5-stage IPO Journey timelines, lot calculators, up-to-5 issue comparisons, and official SEBI/exchange document links.",
      href: "/ipos",
    },
    {
      icon: FileText,
      title: "Corporate Filing Radar",
      desc: "Searchable corporate disclosures across results, orders, dividends, buybacks, splits, and board meetings.",
      href: "/filings",
    },
    {
      icon: Calculator,
      title: "30+ Financial Calculators & Valuation Lab",
      desc: "Client-side SIP, Step-up SIP, SWP, XIRR, DCF, Graham Number, WACC, CAPM, YTM, Duration, FD, RD, and FIRE tools.",
      href: "/valuation-lab",
    },
    {
      icon: Bell,
      title: "Smart Calendar & Updates Centre",
      desc: "IST-first economic and IPO milestone schedule with Google Calendar links and .ics reminders.",
      href: "/calendar",
    },
    {
      icon: ShieldCheck,
      title: "Source & Verification Transparency",
      desc: "Every verified record displays its original source, publication time, verification timestamp, and correction history.",
      href: "/research",
    },
  ];

  return (
    <Section
      active="/android"
      title="Filing Desk India — Platform & Android"
      description="Financial Markets. Simplified. Built as a fast, low-data web terminal with a companion native Android app under active development."
    >
      <TerminalPanel className="pad" ariaLabel="Platform overview">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div style={{ maxWidth: 680 }}>
            <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
              <StatusBadge tone="confirmed" label="Web Terminal Live" />
              <StatusBadge tone="tentative" label="Android App In Development" />
            </div>
            <h2 style={{ marginBottom: 8 }}>
              Institutional clarity for Indian retail investors and analysts
            </h2>
            <p className="muted" style={{ lineHeight: 1.65 }}>
              Designed to run smoothly on affordable Android handsets as well as multi-monitor desktop terminals, sharing a unified design token system across web and native Android.
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <Link href="/" className="button primary">
              <Smartphone size={14} /> Open Web Terminal
            </Link>
            <Link href="/calculators" className="button">
              <Scale size={14} /> Explore Calculators
            </Link>
          </div>
        </div>
      </TerminalPanel>

      <div className="two-columns">
        {pillars.map((p) => (
          <TerminalPanel key={p.title} ariaLabel={p.title}>
            <PanelHead
              title={p.title}
              icon={<p.icon size={15} />}
              href={p.href}
              linkLabel="Open"
            />
            <div className="fd-panel-body">
              <p className="muted" style={{ margin: 0, lineHeight: 1.6 }}>
                {p.desc}
              </p>
            </div>
          </TerminalPanel>
        ))}
      </div>
    </Section>
  );
}

function NewspaperIcon({ size }: { size: number }) {
  return <FileText size={size} aria-hidden="true" />;
}
