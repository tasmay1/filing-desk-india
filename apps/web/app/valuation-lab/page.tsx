import { Section } from "@/components/shell";
import { Calculators } from "@/components/calculators";
import { calculatorNames, type CalculatorKind } from "@filing-desk/shared";

export const metadata = {
  title: "Valuation Lab & Financial Calculators",
  alternates: { canonical: "/valuation-lab" },
  description:
    "Intrinsic valuation, DCF, Graham Number, ROE, ROCE, WACC, CAPM, and financial calculators.",
};

export default async function ValuationLabPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = await searchParams;
  const key = typeof q.tool === "string" ? q.tool : "";
  const initial: CalculatorKind = key in calculatorNames ? (key as CalculatorKind) : "cagr";
  return (
    <Section
      active="/valuation-lab"
      title="Valuation Lab"
      description="Valuation models, return ratios, cost of capital, and financial calculators with transparent formulas and editable assumptions."
    >
      <Calculators initial={initial} sample={q.sample === "1"} />
    </Section>
  );
}
