import {
  EXT_CALCULATORS,
  EXT_CATEGORIES,
  calculatorNames,
  type CalculatorKind,
  type ExtCalculatorId,
  type ExtCategory,
} from "@filing-desk/shared";
import Link from "next/link";
import type { Metadata } from "next";
import { Section } from "@/components/shell";
import { calculatorPages, calculatorPath } from "@/lib/calculator-pages";
import { Calculators } from "@/components/calculators";
import { CalculatorSuite } from "@/components/terminal/calculator-suite";

const metadata: Metadata = {
  alternates: { canonical: "/calculators" },
  title: "Financial Calculators: SIP, EMI, CAGR & IPO",
  description:
    "Free financial calculators for India: SIP, step-up SIP, EMI, CAGR, lumpsum, retirement, IPO lot cost and more, each with its formula and assumptions.",
};

// A calculator opened by query string points search engines to its own page.
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ tool?: string }>;
}): Promise<Metadata> {
  const { tool } = await searchParams;
  return typeof tool === "string" && Object.hasOwn(calculatorNames, tool)
    ? { ...metadata, alternates: { canonical: calculatorPath(tool as CalculatorKind) } }
    : metadata;
}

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
      <section className="panel pad" style={{ marginTop: 22 }}>
        <h2>Calculator guides</h2>
        <ul className="bullets">
          {(Object.keys(calculatorPages) as CalculatorKind[]).map((kind) => (
            <li key={kind}>
              <Link className="link" href={calculatorPath(kind)}>
                {calculatorPages[kind].title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Section>
  );
}
