import { Section, DataState, Empty } from "@/components/shell";
import { desk } from "@/lib/data";
import { label, istDate, istTime } from "@/lib/format";
export const dynamic = "force-dynamic";
export const metadata = { title: "Market Overview" };
export default async function Page() {
  const data = await desk(),
    quotes = [
      ...new Map(
        data.quotes.map((q) => [q.symbol, q] as const).reverse(),
      ).values(),
    ];
  return (
    <Section
      active="/markets"
      title="Market Overview"
      description="Indian and global indices, commodities, currencies and crypto with source times and data frequency."
    >
      <DataState state={data.state === "demo" ? "unconfigured" : data.state} />
      <section className="panel">
        {quotes.length ? (
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  {[
                    "Instrument",
                    "Value",
                    "Change",
                    "Data frequency",
                    "Observed (IST)",
                    "Source",
                  ].map((s) => (
                    <th key={s}>{s}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {quotes.map((q) => (
                  <tr key={q.symbol}>
                    <td>{q.display_name}</td>
                    <td>
                      {q.value} {q.currency}
                    </td>
                    <td>
                      {q.change_percent == null ? "—" : q.change_percent + "%"}
                    </td>
                    <td>{label(q.frequency)}</td>
                    <td>
                      {istDate(q.observed_at)} {istTime(q.observed_at)}
                    </td>
                    <td>{q.source?.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty title="Market data unavailable">
            <p>
              No provider with commercial public display rights is configured.
            </p>
          </Empty>
        )}
      </section>
      <div className="two-columns">
        {[
          [
            "Indian indices",
            "Nifty 50 · Sensex · Bank Nifty · India VIX · Gift Nifty",
          ],
          ["Global indices", "Nasdaq · S&P 500"],
          ["Commodities", "Gold · Silver · Crude oil"],
          ["Currencies and crypto", "USD/INR · Bitcoin"],
        ].map(([n, v]) => (
          <section className="panel pad" key={n}>
            <h2>{n}</h2>
            <p>{v}</p>
          </section>
        ))}
      </div>
    </Section>
  );
}
