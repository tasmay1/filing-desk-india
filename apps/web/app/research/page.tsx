import { Section } from "@/components/shell";
import { Research } from "@/components/research";
import { desk } from "@/lib/data";
import { library } from "@/lib/research";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Research Library: Search Filings & Definitions",
  alternates: { canonical: "/research" },
  description:
    "Search published filings, IPO records and financial definitions, and follow each result back to its original source.",
};
export default async function Page() {
  const data = await desk();
  return (
    <Section
      active="/research"
      title="Document research"
      description="Find definitions, reported figures and source passages. Follow each citation back to the original record."
    >
      {data.state === "unavailable" && (
        <p role="status">
          Records are temporarily unavailable. You can still search the
          glossary.
        </p>
      )}
      <Research rows={library(data)} />
    </Section>
  );
}
