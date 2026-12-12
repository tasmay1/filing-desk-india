import { Section } from "@/components/shell";
import { Calculators } from "@/components/calculators";
export const metadata = {
  title: "Financial Calculators",
  description:
    "Ten investment, borrowing and financial planning calculators with transparent assumptions.",
};
export default function Page() {
  return (
    <Section
      active="/calculators"
      title="Calculators"
      description="Use your own inputs to explore financial estimates."
    >
      <Calculators />
    </Section>
  );
}
