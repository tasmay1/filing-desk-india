import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { calculate } from "@filing-desk/shared";
import { Section } from "@/components/shell";
import { Calculators } from "@/components/calculators";
import {
  calculatorBySlug,
  calculatorFormulas,
  calculatorPages,
  calculatorPath,
} from "@/lib/calculator-pages";
import { money } from "@/lib/format";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ tool: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const kind = calculatorBySlug((await params).tool);
  if (!kind) notFound();
  const { title, description } = calculatorPages[kind];
  return { title, description, alternates: { canonical: calculatorPath(kind) } };
}
export default async function Page({ params }: Props) {
  const kind = calculatorBySlug((await params).tool);
  if (!kind) notFound();
  const page = calculatorPages[kind];
  const result = calculate(kind, page.example.inputs);
  return (
    <Section
      active="/calculators"
      parent={{ href: "/calculators", title: "Financial Calculator Centre" }}
      title={page.title.split(":")[0]}
      description={page.description}
    >
      <Calculators key={kind} initial={kind} sample={false} />
      <article className="panel pad detail" style={{ marginTop: 22 }}>
        <h2>How it works</h2>
        <p className="prose">{page.intro}</p>
        <h2>Formula</h2>
        <p className="prose">{calculatorFormulas[kind]}</p>
        <h2>Worked example</h2>
        <p className="prose">
          {page.example.text}. {result.label}:{" "}
          <strong>
            {page.example.unit === "percent"
              ? result.value.toFixed(2) + "%"
              : money(result.value)}
          </strong>
          .
        </p>
        <h2>Before you rely on the result</h2>
        <ul className="bullets">
          {page.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
        <h2>Related calculators</h2>
        <div className="actions">
          {page.related.map((k) => (
            <Link key={k} href={calculatorPath(k)}>
              {calculatorPages[k].title.split(":")[0]}
            </Link>
          ))}
        </div>
      </article>
    </Section>
  );
}
