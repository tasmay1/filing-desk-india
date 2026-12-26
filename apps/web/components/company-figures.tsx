import { Fragment } from "react";
import { ChartNoAxesColumn } from "lucide-react";
import { TerminalPanel, PanelHead } from "@/components/terminal/panel";
import { figure, type CompanyFigures } from "@/lib/company-figures";
import { safeUrl } from "@/lib/format";

/** Year-on-year change, or null when the sign or base makes a percentage meaningless. */
const change = (now: number, then: number | undefined) =>
  then && then > 0 && now > 0 ? ((now - then) / then) * 100 : null;

export function KeyNumbers({ data }: { data: CompanyFigures }) {
  const { quarters, rows } = data;
  const latest = quarters.at(-1)!;
  const yearAgo = quarters.at(-5);
  const top = Math.max(...quarters.map((q) => q[1].profit));
  return (
    <TerminalPanel id="key-numbers" ariaLabel="Key numbers" className="company-section">
      <PanelHead title="Key numbers" icon={<ChartNoAxesColumn size={15} />} />
      <div className="fd-panel-body">
        <h3 className="figures-title">What changed in {latest[0]}</h3>
        <ul className="bullets">
          {data.summary.map((line) => <li key={line}>{line}</li>)}
        </ul>
        <p className="note">
          AI-drafted summary of the company&rsquo;s{" "}
          <a className="link" href={safeUrl(latest[2])!} target="_blank" rel="noopener noreferrer">results filing</a>.
          Not investment advice.
        </p>

        <h3 className="figures-title">Net profit by quarter, ₹ crore</h3>
        <ol className="figures-bars">
          {quarters.map(([period, values], i) => (
            <li key={period} title={`${period}: ₹${figure("profit", values.profit)} crore`}>
              {/* The table below carries every value; label only the ends of the trend. */}
              <span>{i === 0 || i === quarters.length - 1 ? figure("profit", values.profit) : ""}</span>
              <i style={{ height: `${Math.max(1, (values.profit / top) * 100)}px` }} />
              <small>
                {period.slice(0, 2)}
                <br />
                FY{period.slice(-2)}
              </small>
            </li>
          ))}
        </ol>
      </div>
      <p className="figures-caption">₹ crore unless marked. {data.basis}. Tap a quarter for its filing.</p>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Quarterly figures">
        <table className="table fd-table figures-table">
          <thead>
            <tr>
              <th scope="col">Measure</th>
              {[...quarters].reverse().map(([period, , filing], i) => (
                <Fragment key={period}>
                <th scope="col" className="is-right">
                  <a href={safeUrl(filing)!} target="_blank" rel="noopener noreferrer">{period}</a>
                </th>
                {i === 0 && <th scope="col" className="is-right">In a year</th>}
                </Fragment>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([name, key]) => {
              const points = key === "npa" || key === "margin";
              const pct = change(latest[1][key], yearAgo?.[1][key]);
              const diff = yearAgo ? latest[1][key] - yearAgo[1][key] : null;
              const shown = points ? diff : pct;
              return (
                <tr key={key}>
                  <th scope="row">{name}</th>
                  <td className="is-right">{figure(key, latest[1][key])}</td>
                  <td className="is-right">
                    {shown === null
                      ? "–"
                      : `${shown > 0 ? "+" : shown < 0 ? "−" : ""}${Math.abs(shown).toFixed(points && key === "npa" ? 2 : 1)}${points ? " pts" : "%"}`}
                  </td>
                  {quarters.slice(0, -1).reverse().map(([period, values]) => (
                    <td key={period} className="is-right">{figure(key, values[key])}</td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </TerminalPanel>
  );
}
