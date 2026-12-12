import { calculatorNames, type CalculatorKind } from "@filing-desk/shared";
import { Section } from "@/components/shell";
import { Calculators } from "@/components/calculators";
export const metadata = {
  alternates: { canonical: "/calculators" },
  title: "Financial Calculators",
  description:
    "Twelve investment, borrowing and financial planning calculators with transparent assumptions.",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    tool?: string;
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
  return (
    <Section
      active="/calculators"
      title="Calculators"
      description="Use your own inputs to explore financial estimates."
    >
      <Calculators
        lots={lots}
        key={[tool, price, shares, lots].join("-")}
        initial={tool}
        price={price}
        shares={shares}
        sample={query.sample === "1"}
      />
    </Section>
  );
}
