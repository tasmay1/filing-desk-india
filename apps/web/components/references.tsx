import type { Filing, Ipo } from "@filing-desk/shared";
import { references } from "@/lib/research";
export function References({ record }: { record: Filing | Ipo }) {
  const rows = references(record);
  if (!rows.length) return null;
  return (
    <section className="panel pad evidence">
      <h2>Document references</h2>
      {rows.map((row, n) => (
        <article key={n}>
          <h3>{row.title}</h3>
          <p>{row.text}</p>
          <a
            className="link"
            href={row.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {row.citation} ↗
          </a>
        </article>
      ))}
    </section>
  );
}
