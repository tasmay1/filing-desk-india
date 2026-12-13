import { Section } from "@/components/shell";
import { DictionaryClient } from "@/components/terminal/dictionary-client";

export const metadata = {
  title: "Financial Dictionary & Learning Centre",
  alternates: { canonical: "/dictionary" },
  description:
    "Original Indian financial glossary covering equity markets, IPOs, mutual funds, ETFs, fixed income, derivatives, valuation ratios, and portfolio management.",
};

export default async function DictionaryPage({
  searchParams,
}: {
  searchParams: Promise<{ term?: string }>;
}) {
  const { term } = await searchParams;
  return (
    <Section
      active="/dictionary"
      title="Financial Dictionary & Learning Centre"
      description="Original definitions, mathematical formulas, and practical Indian market examples linked directly to calculators and research."
    >
      <DictionaryClient initialTerm={term ?? ""} />
    </Section>
  );
}
