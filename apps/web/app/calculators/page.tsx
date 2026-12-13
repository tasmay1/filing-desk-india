import {
  EXT_CALCULATORS,
  EXT_CATEGORIES,
  calculatorNames,
  type CalculatorKind,
  type ExtCalculatorId,
  type ExtCategory,
} from "@filing-desk/shared";
import { Section } from "@/components/shell";
import { Calculators } from "@/components/calculators";
import { CalculatorSuite } from "@/components/terminal/calculator-suite";

export const metadata = {
  alternates: { canonical: "/calculators" },
  title: "Financial Calculator Centre",
  description:
    "Investment, trading, valuation, fixed-income, and personal finance calculators with transparent formulas and assumptions.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    tool?: string;
    category?: string;
    suite?: string;
    price?: string;
    shares?: string;
    lots?: string;
    sample?: string;
  }>;
}) {
  const query = await searchParams,
    tool =
      query.tool && Object.hasOwn(calculatorNames, query.tool)
        ? (query.tool as CalculatorKind)
        : "sip";
  const price =
    tool === "ipo" && /^[0-9]{1,10}(\.[0-9]{1,2})?$/.test(query.price ?? "")
      ? query.price
      : undefined;
  const shares =
    tool === "ipo" && /^[0-9]{1,8}$/.test(query.shares ?? "")
      ? query.shares
      : undefined;
  const lots =
    tool === "ipo" && /^[1-9]\d{0,5}$/.test(query.lots ?? "")
      ? query.lots
      : undefined;

  const initialCategory: ExtCategory = EXT_CATEGORIES.some(
    (c) => c.id === query.category,
  )
    ? (query.category as ExtCategory)
    : "investment";
  const initialSuiteId = EXT_CALCULATORS.some((c) => c.id === query.suite)
    ? (query.suite as ExtCalculatorId)
    : undefined;

  return (
    <Section
      active="/calculators"
      title="Financial Calculator Centre"
      description="Use your own inputs and transparent formulas to evaluate investments, trading risk, valuations, fixed income, and personal goals."
    >
      <Calculators
        lots={lots}
        key={[tool, price, shares, lots].join("-")}
        initial={tool}
        price={price}
        shares={shares}
        sample={query.sample === "1"}
      />
      <CalculatorSuite
        initialCategory={initialCategory}
        initialToolId={initialSuiteId}
      />
    </Section>
  );
}
