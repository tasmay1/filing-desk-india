import { account } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { validateBatch } from "@/lib/batch";
import { Section } from "@/components/shell";
import { istDate, istTime } from "@/lib/format";
export const dynamic = "force-dynamic";
async function submit(form: FormData) {
  "use server";
  const a = await account();
  if (a.state !== "authenticated" || !a.admin) notFound();
  let result = "failed";
  try {
    const undo = String(form.get("undo") ?? "");
    if (undo) {
      if (form.get("confirm") !== "yes") throw Error();
      const { error } = await a.client.rpc("undo_editorial_batch", {
        p_id: undo,
      });
      if (!error) result = "undo";
    } else {
      const { rows } = validateBatch(String(form.get("batch") ?? ""));
      const apply = form.get("mode") === "import";
      const { data, error } = await a.client.rpc("import_editorial", {
        p_rows: rows,
        p_check: !apply,
      });
      if (!error && data && !data.error) result = apply ? "drafts" : "checked";
      else if (!error && data?.record && data?.field)
        result = `invalid-${data.record}-${data.field}`;
    }
  } catch (e) {
    if (e instanceof Error) {
      const match = /^Record (\d+), field ([A-Za-z][A-Za-z0-9_]*):/.exec(
        e.message,
      );
      if (match) result = `invalid-${match[1]}-${match[2]}`;
    }
  }
  redirect("/admin/imports?result=" + result);
}
export default async function Imports({
  searchParams,
}: {
  searchParams: Promise<{ result?: string }>;
}) {
  const a = await account();
  if (a.state !== "authenticated" || !a.admin) notFound();
  const { result } = await searchParams;
  const invalid = /^invalid-(\d+)-([A-Za-z][A-Za-z0-9_]*)$/.exec(result ?? "");
  const { data, error } = await a.client
    .from("editorial_batches")
    .select("id,created_at,action,skipped,items,digest,error_code")
    .order("created_at", { ascending: false })
    .limit(30);
  return (
    <Section
      active="/admin"
      title="Financial data imports"
      description="Private editorial intake · no automatic publication"
    >
      <section className="panel pad">
        <h2>Check evidence and permissions</h2>
        <p>
          Paste up to 500 verified JSON records (750 KB). Run a dry check,
          inspect history, then submit the same JSON within 30 minutes. Every
          record still requires editorial approval.
        </p>
        {result && (
          <p role="status">
            {result === "checked"
              ? "Dry run complete. No content saved."
              : result === "drafts"
                ? "Imported as private drafts."
                : result === "undo"
                  ? "Rollback complete. Changed or reviewed items were preserved."
                  : invalid
                    ? `Record ${invalid[1]}, field ${invalid[2]}: rejected by validation or source permissions. See Import history for the detailed reason.`
                    : "Batch refused. Check the format, source rights and dry run history."}
          </p>
        )}
        <form action={submit}>
          <label>
            JSON batch
            <textarea
              required
              name="batch"
              rows={9}
              className="control"
              style={{ width: "100%", height: "auto" }}
              maxLength={750000}
              spellCheck={false}
            />
          </label>
          <div className="actions">
            <button className="button" name="mode" value="check">
              Dry run
            </button>
            <button className="button" name="mode" value="import">
              Import private drafts
            </button>
          </div>
        </form>
      </section>
      <section className="panel pad">
        <h2>Import history</h2>
        {error
          ? "History unavailable"
          : !data.length
            ? "No imports yet"
            : data.map((b) => (
                <article className="entry" key={b.id}>
                  <div>
                    <h3>
                      {b.action} · {istDate(b.created_at)}{" "}
                      {istTime(b.created_at)} IST
                    </h3>
                    <p>
                      {b.error_code ||
                        b.items.length +
                          " accepted · " +
                          b.skipped +
                          " skipped"}{" "}
                      · {b.digest.slice(0, 12)}
                    </p>
                    {b.action === "import" && b.items.length > 0 && (
                      <form action={submit}>
                        <label>
                          <input
                            required
                            name="confirm"
                            value="yes"
                            type="checkbox"
                          />{" "}
                          Remove only untouched drafts in this batch
                        </label>
                        <button className="button" name="undo" value={b.id}>
                          Roll back
                        </button>
                      </form>
                    )}
                  </div>
                </article>
              ))}
      </section>
    </Section>
  );
}
