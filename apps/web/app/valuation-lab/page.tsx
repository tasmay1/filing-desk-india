import Link from "next/link";
import { Scale } from "lucide-react";
import { EXT_CALCULATORS, type ExtCalculatorId } from "@filing-desk/shared";
import { Section } from "@/components/shell";
import { CalculatorSuite } from "@/components/terminal/calculator-suite";
import { TerminalPanel, PanelHead } from "@/components/terminal/panel";

export const metadata = {
  title: "Stock Valuation Calculators: DCF, Graham, WACC",
  alternates: { canonical: "/valuation-lab" },
  description:
    "Value a stock with DCF, Graham Number, EV/EBITDA, PEG, ROCE, dividend discount, WACC and CAPM calculators with editable assumptions.",
};

export default async function ValuationLabPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = await searchParams;
  const suiteParam = typeof q.suite === "string" ? q.suite : "";
  const initialToolId = EXT_CALCULATORS.some((c) => c.id === suiteParam)
    ? (suiteParam as ExtCalculatorId)
    : "dcf";

  return (
    <Section
      active="/valuation-lab"
      title="Valuation Lab"
      description="Standalone intrinsic valuation, return ratios, and cost-of-capital tools with editable assumptions and transparent formulas."
    >
      <CalculatorSuite
        initialCategory="valuation"
        initialToolId={initialToolId}
      />
      <div style={{ marginTop: 22 }}>
        <TerminalPanel ariaLabel="Related learning and research">
          <PanelHead
            title="Related Valuation Concepts"
            icon={<Scale size={15} />}
            href="/dictionary"
            linkLabel="Financial Dictionary"
          />
          <div className="fd-panel-body">
            <div className="actions" style={{ margin: 0 }}>
              <Link href="/dictionary#dcf-wacc">DCF &amp; WACC guide</Link>
              <Link href="/dictionary#margin-of-safety-graham">
                Graham Number &amp; Margin of Safety
              </Link>
              <Link href="/dictionary#roce-roe">ROE vs ROCE</Link>
              <Link href="/calculators">All Financial Calculators</Link>
            </div>
          </div>
        </TerminalPanel>
      </div>
    </Section>
  );
}
