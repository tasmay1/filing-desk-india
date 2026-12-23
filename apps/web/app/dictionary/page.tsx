import { Section } from "@/components/shell";
import { DictionaryClient } from "@/components/terminal/dictionary-client";

export const metadata = {
  title: "Financial Dictionary: Market Terms Explained",
  alternates: { canonical: "/dictionary" },
  description:
    "Plain definitions of Indian market terms such as OFS, market breadth, WACC and YTM, with formulas and worked rupee examples.",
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
