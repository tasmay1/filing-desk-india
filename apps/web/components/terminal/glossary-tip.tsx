import Link from "next/link";
import { HelpCircle } from "lucide-react";

export function GlossaryTip({
  term,
  summary,
}: {
  term: string;
  summary: string;
}) {
  return (
    <Link
      href={`/dictionary?term=${encodeURIComponent(term)}`}
      className="fd-glossary-tip"
      title={`${term}: ${summary}`}
      aria-label={`Definition of ${term}: ${summary}`}
    >
      <HelpCircle size={13} aria-hidden="true" />
    </Link>
  );
}
